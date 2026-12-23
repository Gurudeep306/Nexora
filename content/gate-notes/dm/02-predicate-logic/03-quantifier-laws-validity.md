---
id: quantifier-laws-validity
subject: dm
chapter: predicate-logic
title: Laws, validity and what follows
order: 3
prerequisites: [nested-quantifiers, equivalence-normal-forms]
pyq_topics: [dm/logic]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every formula, count and answer is worked out by _checks/dm/ch02_*.py."
  - "PYQs: src/gate/questions.json (dm/logic); every key derived again in _checks/dm/ch02_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 1.4, 1.5 and 5.1."
updated: "2026-12-23"
---

A formula with quantifiers is **valid** when it is true in every world: every non-empty domain, every choice of the
predicates. To show that it is not valid, one world is enough, and two elements usually do.

:::machine{#fig-first-law spec="dm-02-first-law" depth="quick"}
:::

## Valid, or broken by a tiny world

**Spot it:** “which formula is (not) valid”, “always true”, “a tautology”, with $\forall$ and $\exists$ on both sides
of an arrow.

:::machine{#fig-law spec="dm-02-law" depth="quick"}
:::

| Works in both directions | Works in one direction only |
|---|---|
| $\forall x\,(P \land Q) \leftrightarrow \forall x\,P \land \forall x\,Q$ | $\forall x\,P \lor \forall x\,Q \to \forall x\,(P \lor Q)$ |
| $\exists x\,(P \lor Q) \leftrightarrow \exists x\,P \lor \exists x\,Q$ | $\exists x\,(P \land Q) \to \exists x\,P \land \exists x\,Q$ |

**Rule:** $\forall$ is a long AND, so it goes well with $\land$. $\exists$ is a long OR, so it goes well with $\lor$.
In the mixed pairs, try to break one direction with two elements.

Break this law yourself:

:::machine{#fig-task-break spec="dm-02-task-break" depth="quick"}
:::

::::example{#ex-exists-step level="medium" title="Valid by following one element" depth="quick"}
Is $\forall x\,(P(x) \to Q(x)) \to (\exists x\,P(x) \to \exists x\,Q(x))$ valid?

:::step{why="To break it, the left must be true and the right false. Then ∃xP is true and ∃xQ is false."}
So some element a has $P$, and nobody has $Q$.
:::

:::step{why="The left side speaks about a too: P(a) → Q(a)."}
Then a has $Q$. That contradicts “nobody has Q”.
:::

:::answer
**Valid**: no world can break it.
:::
::::

:::trick{#trick-split title="Give a and b one property each" depth="quick"}
Take the domain $\{a, b\}$. Let only a have $P$ and only b have $Q$. Put this world into every option first.

- **Works when:** the formula joins $P$ and $Q$ with $\lor$, $\land$ or $\to$ under mixed quantifiers.
- **Fails when:** a formula survives. That proves nothing yet; then follow one element, or try a world with nobody in $Q$.
- **Example:** $\exists x\,P \land \exists x\,Q$ is true here, and $\exists x\,(P \land Q)$ is false.
:::

:::trick{#trick-kill title="Kill the ∀ on the left side" depth="quick"}
In $(\forall x\,P \to \dots) \to \dots$ add an element b without $P$. The inner $\forall x\,P$ is now false, so its implication is true for free. Use a to break the rest.

- **Works when:** a $\forall$ stands on the left of an inner arrow.
- **Fails when:** the $\forall$ is the outer premise, as in $\forall x\,(P \to Q) \to \dots$. Making it false makes the whole formula true.
- **Example:** $(\forall x\,P \to \forall x\,Q) \to \forall x\,(P \to Q)$ breaks: a has $P$ only, b has nothing.
:::

::::example{#ex-two-witnesses view="row" level="easy" title="Two ∃s, two witnesses" adds="the two witnesses need not be the same element" depth="quick"}
Is $(\exists x\,P(x) \land \exists x\,Q(x)) \to \exists x\,(P(x) \land Q(x))$ valid?

:::step{why="Each ∃ on the left may choose its own x."}
Let a have $P$ only and b have $Q$ only. The left side is true.
:::

:::step{why="The ∃ on the right needs one element with both."}
Nobody has both, so the right side is false.
:::

:::answer
**Not valid.** “Some are rich and some are wise” gives no rich and wise person.
:::

:::machine{#fig-two-witnesses spec="dm-02-ex-two-witnesses" depth="quick"}
:::
::::

::::example{#ex-iff view="row" level="medium" title="The same law with ↔" adds="two sentences can agree by both being false" depth="quick"}
Compare $\forall x\,(P \leftrightarrow Q) \to (\forall x\,P \leftrightarrow \forall x\,Q)$ with its converse.

:::step{why="If P and Q agree at every element, “all have P” and “all have Q” agree too."}
The first is valid.
:::

:::step{why="Two false sentences are equivalent."}
Let a have $P$ only and b have $Q$ only. $\forall x\,P$ and $\forall x\,Q$ are both false, and $P$, $Q$ differ at a.
:::

:::answer
The first is valid, the converse is not.
:::

:::machine{#fig-iff spec="dm-02-ex-iff" depth="quick"}
:::
::::

::::example{#ex-count-break view="row" level="medium" title="How many worlds break it?" adds="count the counter-worlds of a law" depth="quick"}
On $\{a, b\}$ there are 16 choices of $P$ and $Q$. How many break $\forall x\,(P \lor Q) \to (\forall x\,P \lor \forall x\,Q)$?

:::step{why="The left side must be true: every element is P only, Q only, or both."}
$3^2 = 9$ worlds.
:::

:::step{why="Take away those where all have P (4) or all have Q (4); one world is in both groups."}
$9 - 4 - 4 + 1 = 2$
:::

:::answer
**2.** With three elements it is $27 - 8 - 8 + 1 = 12$.
:::

:::machine{#fig-count-break spec="dm-02-ex-count-break" depth="quick"}
:::
::::

::::example{#ex-syllogism view="row" level="gate" title="Which conclusion follows?" adds="chains of “all” and “some” as one implication" depth="quick"}
Given “all A are B”. Which is a correct argument?

1. Some B are C, so some A are C.
2. Some A are C, so some B are C.

:::step{why="The B that is C may lie outside A."}
Argument 1 breaks with one element that is $B$ and $C$ and not $A$.
:::

:::step{why="Follow the element that is A and C: it is also B."}
Argument 2 holds.
:::

:::answer
Only argument **2**.
:::

:::machine{#fig-syllogism spec="dm-02-ex-syllogism" depth="quick"}
:::
::::

::::example{#ex-three-elements view="row" level="gate" title="Two elements are not enough" adds="a formula that needs a third element to break" depth="quick"}
Can a world with two elements break this formula?

$(\exists x\,P \land \exists x\,Q \land \exists x\,\lnot(P \lor Q)) \to \exists x\,(P \land Q)$

:::step{why="The right side must be false, so no element has both."}
Then the elements for the three ∃s are all different.
:::

:::step{why="One has P only, one has Q only, one has neither."}
That takes three elements.
:::

:::answer
**No.** Three elements break it. So “it holds for two elements” is no proof of validity.
:::

:::machine{#fig-three-elements spec="dm-02-ex-three-elements" depth="quick"}
:::
::::

:::pyq{id="cse-2016-2-cs-27" view="row" title="Which one is NOT valid?" tests="trick-split" depth="quick"}
:::
:::pyq{id="cse-2015-2-cs-55" view="row" title="Which one is a tautology?" tests="fig-law" depth="quick"}
:::
:::pyq{id="it-2007-cs-21" view="row" title="One valid formula of four" tests="trick-split" depth="quick"}
:::
:::pyq{id="it-2005-cs-36" view="row" title="Always true, or not" tests="trick-split,trick-kill" depth="quick"}
:::
:::pyq{id="cse-2003-cs-32" view="row" title="With α and β" tests="trick-kill" depth="quick"}
:::
:::pyq{id="cse-1992-a-2-xv" view="row" title="Choose all that are valid" tests="trick-split" depth="quick"}
:::

:::note{#note-15-55 title="About GATE 2015" depth="quick"}
Option D as printed is valid too: both sides say that $P$ holds for every pair. The published key is C.
:::
:::practice{id="nx-dm-02-03-q01" view="row" title="Two valid ones" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q02" view="row" title="Count the counter-worlds" depth="quick"}
:::

## Move a quantifier past W

**Spot it:** a formula $W$ or $\beta$ “without a free x”, and a quantifier that jumps over it.

:::machine{#fig-past spec="dm-02-past" depth="quick"}
:::

**Rule:** $W$ may join or leave the quantifier with $\land$, with $\lor$, and on the **left** of $\to$. When $W$ stands
on the **right** of $\to$, the quantifier **flips**:

$$\forall x\,(P(x) \to W) \leftrightarrow (\exists x\,P(x) \to W) \qquad \exists x\,(P(x) \to W) \leftrightarrow (\forall x\,P(x) \to W)$$

::::example{#ex-anyone level="medium" title="If anyone shouts, the baby wakes" depth="quick"}
$S(x)$: x shouts, $W$: the baby wakes. Write it with the quantifier in front of all, and with it on the left only.

:::step{why="Each single person is enough to wake the baby."}
$\forall x\,(S(x) \to W)$
:::

:::step{why="“Somebody shouts” is all that the left side needs."}
$\exists x\,S(x) \to W$
:::

:::answer
Both say the same: $\forall$ outside, $\exists$ on the left.
:::
::::

:::trick{#trick-flip-left title="Left of → means flip" depth="quick"}
Moving a quantifier out of the left side of $\to$ flips it, because $P \to W$ is $\lnot P \lor W$. All other places keep it.

- **Works when:** the other part has no free x.
- **Fails when:** the x is also used in the other part. Rename it first.
- **Example:** $\exists x\,P(x) \to W$ is $\forall x\,(P(x) \to W)$. An option with the same quantifier on both sides is wrong.
:::

:::trick{#trick-w-values title="Put W = T, then W = F" depth="quick"}
$W$ is the same for all x, so it is just T or F. Put both values in and compare the sides.

- **Works when:** $W$ (or $\beta$) has no free x.
- **Fails when:** you test only one value. With $W$ = T every formula that ends in $\to W$ looks fine.
- **Example:** $W$ = F turns $\forall x\,(P \to W)$ into $\forall x\,\lnot P$, and $\forall x\,P \to W$ into $\lnot\forall x\,P$. They differ.
:::

::::example{#ex-w-two view="row" level="easy" title="Test with the two values of W" adds="∨ keeps the quantifier, → on its right side flips it" depth="quick"}
Check $\forall x\,(P(x) \lor W) \leftrightarrow (\forall x\,P(x) \lor W)$ with both values of $W$.

:::step{why="Something ∨ T is T."}
$W$ = T: both sides are true.
:::

:::step{why="Something ∨ F is that something."}
$W$ = F: both sides are $\forall x\,P(x)$.
:::

:::answer
**Valid.** The figure also tests the wrong law for $\to$.
:::

:::machine{#fig-w-two spec="dm-02-ex-w-two" depth="quick"}
:::
::::

::::example{#ex-drinker view="row" level="medium" title="A strange sentence that is valid" adds="∃ with → can be true for a reason you did not expect" depth="quick"}
In every room there is a person x such that, if x drinks, then everybody drinks. Is
$\exists x\,(P(x) \to \forall y\,P(y))$ valid?

:::step{why="∀yP(y) has no free x, so it plays the part of W."}
The formula is $\forall x\,P(x) \to \forall y\,P(y)$.
:::

:::step{why="Both sides are the same sentence with another letter."}
A sentence implies itself.
:::

:::answer
**Valid.** If somebody does not drink, choose that person as x.
:::

:::machine{#fig-drinker spec="dm-02-ex-drinker" depth="quick"}
:::
::::

::::example{#ex-prenex view="row" level="medium" title="All quantifiers in front" adds="pull out two quantifiers, one of them flips" depth="quick"}
Write $\exists x\,P(x) \to \forall y\,Q(y)$ with both quantifiers in front.

:::step{why="∃x stands on the left of →, so it flips."}
$\forall x\,(P(x) \to \forall y\,Q(y))$
:::

:::step{why="∀y stands on the right, so it keeps its kind."}
$\forall x\,\forall y\,(P(x) \to Q(y))$
:::

:::answer
$\forall x\,\forall y\,(P(x) \to Q(y))$. This shape is called **prenex form**.
:::

:::machine{#fig-prenex spec="dm-02-ex-prenex" depth="quick"}
:::
::::

::::example{#ex-rename view="row" level="gate" title="Rename before you pull out" adds="two quantifiers with the same letter may not be merged" depth="quick"}
Write $\forall x\,P(x) \lor \forall x\,Q(x)$ with all quantifiers in front.

:::step{why="The two x have nothing to do with each other, so give one a new name."}
$\forall x\,P(x) \lor \forall y\,Q(y)$
:::

:::step{why="Now each part has no free letter of the other."}
$\forall x\,\forall y\,(P(x) \lor Q(y))$
:::

:::answer
$\forall x\,\forall y\,(P(x) \lor Q(y))$. With one shared x, $\forall x\,(P(x) \lor Q(x))$, it would be weaker.
:::

:::machine{#fig-rename spec="dm-02-ex-rename" depth="quick"}
:::
::::

:::pyq{id="cse-2020-cs-39" view="row" title="Four laws with W" tests="trick-flip-left" depth="quick"}
:::
:::pyq{id="it-2008-it-21" view="row" title="Four laws with β" tests="trick-flip-left,trick-w-values" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q03" view="row" title="Out of the left side" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q04" view="row" title="Which laws hold for W?" depth="quick"}
:::

## What does ∀x∃y R imply?

**Spot it:** “which of the sentences are implied by F”, with one relation $R(x, y)$.

:::machine{#fig-implied spec="dm-02-implied" depth="quick"}
:::

**Rule:** “F implies G” means: every grid that satisfies F satisfies G. One grid with F true and G false ends the
question.

::::example{#ex-empty-column level="medium" title="A grid that breaks III" depth="quick"}
Given $\forall x\,\exists y\,R$. Must $\forall y\,\exists x\,R$ hold?

:::step{why="We need a mark in every row, and one column without a mark."}
Domain $\{a, b\}$: mark $(a, a)$ and $(b, a)$.
:::

:::step{why="Column b is empty."}
No x has $R(x, b)$.
:::

:::answer
**No.** Everyone likes someone, and still nobody may like b.
:::
::::

:::trick{#trick-two-grids title="Two test grids" depth="quick"}
Draw the grid with marks on the **diagonal** only, and the grid with **one full column** only. Both have a mark in every row. Test each option on both.

- **Works when:** the premise is $\forall x\,\exists y\,R$ and the options use the same $R$.
- **Fails when:** more premises are given. The grids must satisfy those too: one full column is not symmetric.
- **Example:** the diagonal breaks $\exists y\,\forall x\,R$; the full column breaks $\forall y\,\exists x\,R$.
:::

:::trick{#trick-ladder title="Walk down the ladder" depth="quick"}
$\forall x\forall y \Rightarrow \exists y\forall x \Rightarrow \forall x\exists y \Rightarrow \exists x\exists y$. Each one gives all that come after it.

- **Works when:** all formulas have the same $R(x, y)$ inside, with no ¬ in front.
- **Fails when:** a ¬ stands in front. Then the ladder runs the other way.
- **Example:** from $\exists y\,\forall x\,R$ you get $\forall x\,\exists y\,R$. The way back is not free.
:::

::::example{#ex-loops view="row" level="easy" title="A loop at every element" adds="reflexive gives a mark in every row and column" depth="quick"}
Given $\forall x\,R(x, x)$. Which follow: $\forall x\,\exists y\,R$, $\forall y\,\exists x\,R$, $\exists y\,\forall x\,R$?

:::step{why="Take y = x in the first, and x = y in the second."}
The first two follow.
:::

:::step{why="Only the diagonal need be marked."}
With two elements no column is full, so the third fails.
:::

:::answer
The first two.
:::

:::machine{#fig-loops spec="dm-02-ex-loops" depth="quick"}
:::
::::

::::example{#ex-symmetric view="row" level="medium" title="Add “symmetric”" adds="a second premise turns a non-consequence into one" depth="quick"}
Given $\forall x\,\exists y\,R(x, y)$ and $R$ symmetric. Does $\forall y\,\exists x\,R(x, y)$ follow now?

:::step{why="Row y has a mark, by the first premise."}
$R(y, x)$ for some x.
:::

:::step{why="Symmetry turns the pair round."}
$R(x, y)$, so column y has a mark.
:::

:::answer
**Yes.** $\exists y\,\forall x\,R$ still does not follow.
:::

:::machine{#fig-symmetric spec="dm-02-ex-symmetric" depth="quick"}
:::
::::

::::example{#ex-non-empty view="row" level="medium" title="Why “non-empty” is printed" adds="what goes wrong when the domain is empty" depth="quick"}
GATE writes “assuming non-empty logical domains”. Which step from $\forall x\,\exists y\,R$ to
$\exists x\,\exists y\,R$ needs this?

:::step{why="With no element at all, ∀ has nothing to check."}
In an empty domain $\forall x\,\exists y\,R$ is true.
:::

:::step{why="∃ needs an element."}
$\exists x\,\exists y\,R$ is false there.
:::

:::answer
The step from “all” to “some”. With one element the implication holds again.
:::
::::

::::example{#ex-together view="row" level="gate" title="Three facts together" adds="serial, symmetric and transitive give reflexive" depth="quick"}
$R$ is symmetric and transitive, and $\forall x\,\exists y\,R(x, y)$. Does $\forall x\,R(x, x)$ follow?

:::step{why="The third fact gives x a partner."}
$R(x, y)$ for some y, and by symmetry $R(y, x)$.
:::

:::step{why="Transitivity joins x to y to x."}
$R(x, x)$.
:::

:::answer
**Yes.** Without the third fact it fails: an element with no arrow has no loop.
:::

:::machine{#fig-together spec="dm-02-ex-together" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-2" view="row" title="Which sentences are implied?" tests="trick-two-grids" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q05" view="row" title="From one full column" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q06" view="row" title="Count the grids that break it" depth="quick"}
:::

## Induction as a formula

**Spot it:** $P(0)$ or $P(1000)$, a step $P(x) \to P(x + 1)$, and the conclusion $\forall x\,P(x)$.

:::machine{#fig-induction spec="dm-02-induction" depth="quick"}
:::

**Rule:** the start and the step together force $P$ exactly at the numbers you can **reach**. The conclusion holds only
if these are all the numbers of the domain.

::::example{#ex-from-three level="medium" title="Start at 3" depth="quick"}
Over $0, 1, 2, \dots$ let $P(3)$ and $\forall x\,(P(x) \to P(x + 1))$ hold. What is certain?

:::step{why="Each step goes one further."}
$P(3), P(4), P(5), \dots$ are certain.
:::

:::step{why="Nothing says anything about smaller numbers."}
$P(0), P(1), P(2)$ may be false.
:::

:::answer
$\forall x\,(x \ge 3 \to P(x))$, not $\forall x\,P(x)$.
:::
::::

:::trick{#trick-first-missed title="Which number is missed?" depth="quick"}
List the numbers you reach: start, one step, two steps. Name one number of the domain that is not in the list. If you find one, the formula is not valid.

- **Works when:** there is one start and one kind of step.
- **Fails when:** there are two steps, or several starts. Then join the lists before you look.
- **Example:** start 1000 with step $+1$ misses 0. Start 1000 with step $-1$ misses 1001.
:::

::::example{#ex-down view="row" level="easy" title="From 5 downwards" adds="a step of −1 reaches finitely many numbers" depth="quick"}
Over $0, 1, 2, \dots$: $P(5)$ holds and each $P(x)$ with $x \ge 1$ gives $P(x - 1)$. For how many numbers is $P$ certain?

:::step{why="5, 4, 3, 2, 1, 0, and there the domain ends."}
Six numbers.
:::

:::answer
**6.** $P(6)$ may be false.
:::

:::machine{#fig-down spec="dm-02-ex-down" depth="quick"}
:::
::::

::::example{#ex-by-two view="row" level="medium" title="Steps of two" adds="a longer step needs more starts" depth="quick"}
$P(0)$ and $\forall x\,(P(x) \to P(x + 2))$. What must be added to get $\forall x\,P(x)$?

:::step{why="From 0 in steps of 2 you reach the even numbers."}
The first number missed is 1.
:::

:::step{why="With P(1) you reach the odd numbers too."}
Add $P(1)$.
:::

:::answer
$P(1)$. A step of $k$ needs the $k$ starts $0, \dots, k - 1$.
:::

:::machine{#fig-by-two spec="dm-02-ex-by-two" depth="quick"}
:::
::::

::::example{#ex-strong view="row" level="medium" title="Strong induction without a start" adds="the start is hidden inside the step" depth="quick"}
Over $0, 1, 2, \dots$: is $\forall x\,[\forall y\,(y < x \to P(y)) \to P(x)] \to \forall x\,P(x)$ valid?

:::step{why="For x = 0 there is no smaller y, so the inner ∀ is true."}
The step itself gives $P(0)$.
:::

:::step{why="Now all numbers below 1 have P, then all below 2, and so on."}
$P(1), P(2), \dots$ follow.
:::

:::answer
**Valid.** No separate $P(0)$ is needed.
:::
::::

::::example{#ex-integers view="row" level="gate" title="Induction over all integers" adds="over ℤ you need a step in each direction" depth="quick"}
Over $\mathbb{Z}$: is $(P(0) \land \forall x\,(P(x) \to P(x + 1))) \to \forall x\,P(x)$ true for every $P$?

:::step{why="From 0 with step +1 you never reach −1."}
Let $P(x)$ be $x \ge 0$: the left side is true, the right side is false.
:::

:::step{why="A step down reaches the rest."}
Add $\forall x\,(P(x) \to P(x - 1))$ and it holds.
:::

:::answer
**No.** The same formula is right over $\mathbb{N}$ and wrong over $\mathbb{Z}$.
:::
::::

:::pyq{id="cse-2025-2-cs-5" view="row" title="Start and step" tests="trick-first-missed" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q07" view="row" title="Two steps at once" depth="quick"}
:::
:::practice{id="nx-dm-02-03-q08" view="row" title="Which starts are enough?" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- $\forall$ splits over $\land$, $\exists$ splits over $\lor$. The mixed laws hold in one direction only.
- Break a law with two elements: a has $P$ only, b has $Q$ only.
- $W$ without x moves freely. Out of the left side of $\to$ the quantifier flips.
- $\forall x\,\exists y\,R$ gives $\exists x\,\exists y\,R$ and nothing about a full or a non-empty column.
- Induction: which numbers does the start reach with the step?
:::

Next: [Worlds, models and logic programs](lesson:models).
