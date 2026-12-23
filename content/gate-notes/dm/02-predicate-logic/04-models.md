---
id: models
subject: dm
chapter: predicate-logic
title: Worlds, models and logic programs
order: 4
prerequisites: [quantifier-laws-validity, inference-resolution]
pyq_topics: [dm/logic]
est_minutes: 35
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every formula, count and answer is worked out by _checks/dm/ch02_*.py."
  - "PYQs: src/gate/questions.json (dm/logic); every key derived again in _checks/dm/ch02_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 1.4 to 1.6."
updated: "2026-12-23"
---

A formula has no value by itself. You choose a domain and say what each letter means, and then it is true or false.
Such a choice is an **interpretation**. If the formula comes out true, the interpretation is a **model** of it.

:::machine{#fig-first-world spec="dm-02-first-world" depth="quick"}
:::

| Word | Meaning |
|---|---|
| Satisfiable | true in **some** world |
| Valid | true in **every** world |
| Unsatisfiable | true in **no** world |

## True in this world?

**Spot it:** “consider the interpretations $I_1$ and $I_2$”, “the formula is satisfiable, valid, …”.

:::machine{#fig-world spec="dm-02-world" depth="quick"}
:::

**Rule:** write what each letter means in this world, then settle the formula from the inside out. A formula is
neither valid nor unsatisfiable when one world makes it true and another makes it false.

Draw a model yourself:

:::machine{#fig-task-draw spec="dm-02-task-draw" depth="quick"}
:::

::::example{#ex-divides-world level="medium" title="Symmetric, in a world of numbers" depth="quick"}
Domain $\{1, 2, 3\}$, and $R(x, y)$ means “x divides y”. Is $\forall x\,\forall y\,(R(x, y) \to R(y, x))$ true?

:::step{why="List the pairs that R holds for."}
$(1,1), (2,2), (3,3), (1,2), (1,3)$
:::

:::step{why="Each pair must have its way back."}
$(1, 2)$ is there, and $(2, 1)$ is not, as 2 does not divide 1.
:::

:::answer
**False** here. With $R$ meaning “equal” it is true, so the formula is satisfiable and not valid.
:::
::::

:::trick{#trick-two-worlds title="One world each way" depth="quick"}
Look for one world that makes the formula true and one that makes it false. Two small worlds settle “satisfiable” and “not valid” together.

- **Works when:** the options are about satisfiable, valid and the negation.
- **Fails when:** you find only one kind. Then try to prove that the other kind cannot exist.
- **Example:** for “symmetric”, no arrows at all gives T, and the single arrow a → b gives F.
:::

:::trick{#trick-same-variable title="Put the same element twice" depth="quick"}
When a formula says $\forall y\,(Q(x, y) \leftrightarrow \lnot Q(y, y))$, put $y = x$. You get $Q(x, x) \leftrightarrow \lnot Q(x, x)$, which is false in every world.

- **Works when:** one ∀ may take the value of another variable, and a letter appears with and without ¬.
- **Fails when:** the formula has $x \ne y$ in front. Then you may not put them equal.
- **Example:** no barber shaves exactly those who do not shave themselves.
:::

::::example{#ex-divides view="row" level="easy" title="One formula, two meanings" adds="the meaning of R decides, not the formula" depth="quick"}
Domain $\{1, \dots, 6\}$. Is $\exists x\,\forall y\,R(x, y)$ true when $R$ means “x divides y”? When it means “y divides x”?

:::step{why="Look for one x that serves every y."}
$x = 1$ divides all: **true**.
:::

:::step{why="Now x must be a multiple of 1, 2, 3, 4, 5 and 6."}
The smallest is 60, which is not in the domain: **false**.
:::

:::answer
True, then false.
:::

:::machine{#fig-divides spec="dm-02-ex-divides" depth="quick"}
:::
::::

::::example{#ex-count-symmetric view="row" level="medium" title="How many worlds are models?" adds="count the models over a fixed domain" depth="quick"}
On $\{a, b\}$, how many of the 16 relations $R$ are models of $\forall x\,\forall y\,(R(x, y) \to R(y, x))$?

:::step{why="The loops (a, a) and (b, b) are free."}
$2 \cdot 2$ choices.
:::

:::step{why="(a, b) and (b, a) come together or not at all."}
2 choices.
:::

:::answer
$2 \cdot 2 \cdot 2 = $ **8**
:::

:::machine{#fig-count-symmetric spec="dm-02-ex-count-symmetric" depth="quick"}
:::
::::

::::example{#ex-barber view="row" level="medium" title="The barber" adds="a formula that no world can make true" depth="quick"}
$S(x, y)$: x shaves y. Is $\exists x\,\forall y\,(S(x, y) \leftrightarrow \lnot S(y, y))$ satisfiable?

:::step{why="The ∀ speaks about every y, so also about the barber."}
Put $y = x$: $S(x, x) \leftrightarrow \lnot S(x, x)$.
:::

:::step{why="A sentence is never equivalent to its own negation."}
No x can work, in any world.
:::

:::answer
**Unsatisfiable**, so its negation is valid.
:::

:::machine{#fig-barber spec="dm-02-ex-barber" depth="quick"}
:::
::::

::::example{#ex-no-chain view="row" level="gate" title="Transitive without a chain" adds="a law about chains is true when there is no chain" depth="quick"}
Domain $\{a, b, c, d\}$ with $R = \{(a, b), (c, d)\}$. Is $R$ transitive? And $R = \{(a, b), (b, a)\}$?

:::step{why="The left side needs R(x, y) and R(y, z): two arrows in a row."}
In the first there are none, so nothing is asked: **true**.
:::

:::step{why="In the second, x = z is allowed: a to b to a."}
$R(a, a)$ is missing: **false**.
:::

:::answer
Yes, then no.
:::

:::machine{#fig-no-chain spec="dm-02-ex-no-chain" depth="quick"}
:::
::::

:::pyq{id="it-2006-cs-21" view="row" title="Satisfiable, valid, or neither" tests="trick-two-worlds" depth="quick"}
:::
:::pyq{id="cse-2003-cs-33" view="row" title="One formula, two interpretations" tests="trick-same-variable" depth="quick"}
:::
:::practice{id="nx-dm-02-04-q01" view="row" title="Three words for four formulas" depth="quick"}
:::

## How small or large is a model?

**Spot it:** “has a model with 7 elements”, “does it have finite models”.

Take a big model of $\exists s\,\exists t\,\forall v\,(\dots)$ and throw elements away:

:::machine{#fig-small spec="dm-02-small" depth="quick"}
:::

**Rule:** if the formula is $\exists \dots \exists\,\forall \dots \forall$ with no function symbols, its $k$ leading
$\exists$s name at most $k$ elements. Keep only these: still a model, of size **at most k**.

As soon as an $\exists$ stands **after** a $\forall$, this fails. The formula may then need infinitely many elements:

:::machine{#fig-chain spec="dm-02-chain" depth="quick"}
:::

::::example{#ex-three-different level="medium" title="Three different elements" depth="quick"}
What is the smallest model of $\exists x\,\exists y\,\exists z\,(x \ne y \land y \ne z \land x \ne z)$?

:::step{why="The formula names three elements and says that no two are equal."}
At least 3 elements are needed.
:::

:::step{why="Three leading ∃s, so 3 are enough."}
$\{a, b, c\}$ is a model, and so is every larger domain.
:::

:::answer
**3.** Without the three $\ne$ it would be 1.
:::
::::

:::trick{#trick-count-leading title="Count the ∃s in front" depth="quick"}
Count the $\exists$ before the first $\forall$. Some model has at most that many elements, however large the given model is.

- **Works when:** all $\exists$ come first, and there are no function symbols. A constant counts like one more $\exists$.
- **Fails when:** an $\exists$ follows a $\forall$: each x may ask for a new element.
- **Example:** three $\exists$, then four $\forall$, and a model of size 7: there is one of size at most 3.
:::

:::trick{#trick-next-and-order title="“Next” with an order never ends" depth="quick"}
Read the parts as three words: everyone has a **next** ($\forall x\,\exists y\,R$), **transitive**, **no loops**. The three together force infinitely many elements.

- **Works when:** all three are given. $(\mathbb{N}, <)$ is then a model.
- **Fails when:** one is missing. With loops allowed one element is enough, and without transitivity a circle of three will do.
- **Example:** asymmetric in place of “no loops” works too, as asymmetric forbids loops.
:::

::::example{#ex-same-element view="row" level="easy" title="May x and y be the same?" adds="different letters may name one element" depth="quick"}
A world has one element a with $R(a, a)$. Is $\exists x\,\exists y\,(R(x, y) \land R(y, x))$ true?

:::step{why="Nothing says x ≠ y."}
Take $x = y = a$. Both parts are $R(a, a)$.
:::

:::answer
**Yes.** The figure asks whether “no two such x and y” is valid. A single loop breaks it.
:::

:::machine{#fig-same-element spec="dm-02-ex-same-element" depth="quick"}
:::
::::

::::example{#ex-loop-model view="row" level="medium" title="Allow loops, and one is enough" adds="dropping one condition turns infinite into 1" depth="quick"}
What is the smallest model of $\forall x\,\exists y\,R(x, y)$ together with “R is transitive”?

:::step{why="Loops are not forbidden now."}
One element a with $R(a, a)$.
:::

:::step{why="Check both sentences in this world."}
a has a next element, itself, and every chain stays at a.
:::

:::answer
**1.**
:::

:::machine{#fig-loop-model spec="dm-02-ex-loop-model" depth="quick"}
:::
::::

::::example{#ex-all-equal view="row" level="medium" title="A sentence that fixes the size" adds="= can say “at most one element”" depth="quick"}
Which domains satisfy $\forall x\,\forall y\,(x = y)$? And $\exists x\,\exists y\,(x \ne y)$?

:::step{why="Any two elements must be the same one."}
Only domains with exactly 1 element.
:::

:::step{why="The second is the negation of the first."}
All domains with 2 or more.
:::

:::answer
Size 1, and size 2 or more.
:::
::::

::::example{#ex-upper view="row" level="gate" title="When 7 elements are impossible" adds="= can put a ceiling on the size" depth="quick"}
Which sizes can a model of $\exists s\,\exists t\,\forall v\,(v = s \lor v = t)$ have?

:::step{why="Every element must be s or t."}
At most 2 elements.
:::

:::step{why="s and t may be the same."}
Size 1 works as well.
:::

:::answer
**1 or 2.** So “a sentence with ∃∃∀ always has larger models” is false.
:::

:::machine{#fig-upper spec="dm-02-ex-upper" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-28" view="row" title="A model with 7 elements is given" tests="trick-count-leading" depth="quick"}
:::
:::pyq{id="cse-1991-b-15-b" view="row" title="Does it have finite models?" tests="trick-next-and-order,fig-chain" depth="quick"}
:::
:::practice{id="nx-dm-02-04-q02" view="row" title="The largest smallest model" depth="quick"}
:::
:::practice{id="nx-dm-02-04-q03" view="row" title="Which ones have a finite model?" depth="quick"}
:::

## Clauses with variables and logic programs

**Spot it:** lines such as $A(x) \leftarrow B(x, y), C(y)$, or “show that the clauses are inconsistent”.

A program rule is an implication written backwards, with $\forall$ in front:

:::machine{#fig-program spec="dm-02-program" depth="quick"}
:::

**Rule:** a variable that stands **only in the body** becomes $\exists$ inside the body. A rule **without a head** says
$\lnot\exists$. The lines of a program are joined by $\land$.

To show that clauses clash, put values into the variables until a letter cancels. Go on to the empty clause:

:::machine{#fig-resolve spec="dm-02-resolve" depth="quick"}
:::

::::example{#ex-rule level="medium" title="Read one rule" depth="quick"}
Write $C(x) \leftarrow P(x, y), S(y)$ as a sentence. ($C$: careful, $P(x, y)$: x is a parent of y, $S$: small.)

:::step{why="Head on the right, body on the left, ∀ for both variables."}
$\forall x\,\forall y\,((P(x, y) \land S(y)) \to C(x))$
:::

:::step{why="y is not in the head, so its ∀ moves to the left of → and flips."}
$\forall x\,(\exists y\,(P(x, y) \land S(y)) \to C(x))$
:::

:::answer
Whoever has a small child is careful.
:::
::::

:::trick{#trick-body-only title="Only in the body means ∃" depth="quick"}
Mark each variable that is missing from the head. In the sentence it gets an $\exists$ around the body. Strike options with $\forall y$ there.

- **Works when:** the option has the form $\forall x\,(\dots \to \text{head})$.
- **Fails when:** the $\forall y$ stands in front of the whole rule. There $\forall$ is right.
- **Example:** $A(x) \leftarrow B(x, y)$ is $\forall x\,(\exists y\,B(x, y) \to A(x))$.
:::

:::trick{#trick-short-clauses title="Start with one-literal clauses" depth="quick"}
A clause with one literal, such as $Q(a)$, removes a literal from another clause and adds nothing. Use these first.

- **Works when:** some clause has one literal. This is always so in GATE's small sets.
- **Fails when:** the constants differ. $Q(a)$ and $\lnot Q(b)$ do not cancel.
- **Example:** $Q(a)$ with $R(a) \lor \lnot Q(a)$ gives $R(a)$: again a single literal, ready for the next step.
:::

::::example{#ex-grandparent view="row" level="easy" title="Somebody in the middle" adds="two parts of a body share a variable" depth="quick"}
Read $G(x, z) \leftarrow P(x, y), P(y, z)$, with $P$: is a parent of.

:::step{why="y is not in the head."}
$\forall x\,\forall z\,(\exists y\,(P(x, y) \land P(y, z)) \to G(x, z))$
:::

:::answer
If x is a parent of somebody who is a parent of z, then x is a grandparent of z.
:::

:::machine{#fig-grandparent spec="dm-02-ex-grandparent" depth="quick"}
:::
::::

::::example{#ex-goal view="row" level="medium" title="A rule without a head" adds="an empty head means “this never happens”" depth="quick"}
Read $\leftarrow L(x, y), L(y, x)$, with $L$: is larger than.

:::step{why="An empty head is F, and “body → F” is ¬body."}
$\forall x\,\forall y\,\lnot(L(x, y) \land L(y, x))$
:::

:::step{why="∀ with ¬ is ¬∃."}
$\lnot\exists x\,\exists y\,(L(x, y) \land L(y, x))$
:::

:::answer
No two things are larger than each other. This is “asymmetric”.
:::

:::machine{#fig-goal spec="dm-02-ex-goal" depth="quick"}
:::
::::

::::example{#ex-socrates view="row" level="medium" title="Prove by adding the opposite" adds="from an argument to clauses with a negated goal" depth="quick"}
All humans are mortal, and Socrates is human. Show that Socrates is mortal.

:::step{why="Write the premises as clauses, and add the negation of the goal."}
$\lnot H(x) \lor M(x)$, $\;H(s)$, $\;\lnot M(s)$
:::

:::step{why="Put x = s, and H(s) cancels."}
$M(s)$, which clashes with $\lnot M(s)$.
:::

:::answer
The empty clause: the opposite is impossible, so the argument is valid.
:::

:::machine{#fig-socrates spec="dm-02-ex-socrates" depth="quick"}
:::
::::

::::example{#ex-new-name view="row" level="medium" title="A new name for the witness" adds="∃ first, with a name nobody uses; ∀ after it" depth="quick"}
Given $\exists x\,(P(x) \land \lnot Q(x))$ and $\forall x\,(P(x) \to R(x))$, show $\exists x\,(R(x) \land \lnot Q(x))$.

:::step{why="The ∃ promises an element, but not which one. So it gets a new name."}
$P(c)$ and $\lnot Q(c)$
:::

:::step{why="A ∀ may be used for any element, so also for c."}
$P(c) \to R(c)$ gives $R(c)$.
:::

:::answer
$R(c) \land \lnot Q(c)$, so such an x exists. Use the $\exists$ premises first. Two $\exists$ need two names.
:::
::::

::::example{#ex-knows view="row" level="gate" title="A value that is found on the way" adds="each side gives a value to the other" depth="quick"}
Are these inconsistent? $\lnot K(x, y) \lor K(y, x)$, $\;K(a, b)$, $\;\lnot K(b, x)$

:::step{why="Put x = a and y = b in the first clause."}
$K(a, b)$ cancels and $K(b, a)$ is left.
:::

:::step{why="The third holds for every x, so also for x = a."}
$\lnot K(b, a)$ clashes with $K(b, a)$.
:::

:::answer
**Yes.** The x of clause 1 and the x of clause 3 are different variables.
:::

:::machine{#fig-knows spec="dm-02-ex-knows" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-71" view="row" title="From a program to a sentence" tests="trick-body-only" depth="quick"}
:::
:::pyq{id="cse-1992-b-15-a" view="row" title="Four clauses that clash" tests="trick-short-clauses,fig-resolve" depth="quick"}
:::

:::note{#note-03-71 title="About GATE 2003" depth="quick"}
Options B and D are printed the same in our copy of the paper. Both are wrong, so the key A is safe.
:::
:::practice{id="nx-dm-02-04-q04" view="row" title="Which sentence is this rule?" depth="quick"}
:::
:::practice{id="nx-dm-02-04-q05" view="row" title="Which sets clash?" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- A model is a world in which the formula is true. Satisfiable: some world. Valid: every world.
- One world each way shows “satisfiable and not valid”.
- $k$ leading $\exists$, then only $\forall$: some model has at most $k$ elements.
- “Next”, transitive and no loops: only infinite models.
- Program rule: a variable only in the body is $\exists$; no head is $\lnot\exists$.
- Resolution: short clauses first, down to the empty clause.
:::

Next: sets, power sets and counting subsets.
