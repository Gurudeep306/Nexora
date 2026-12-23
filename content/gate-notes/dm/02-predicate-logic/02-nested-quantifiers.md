---
id: nested-quantifiers
subject: dm
chapter: predicate-logic
title: Order, negation and reading formulas
order: 2
prerequisites: [predicates-quantifiers]
pyq_topics: [dm/logic]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every formula, count and answer is worked out by _checks/dm/ch02_*.py."
  - "PYQs: src/gate/questions.json (dm/logic); every key derived again in _checks/dm/ch02_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, section 1.5."
updated: "2026-12-23"
---

Two quantifiers in a row are read like two nested loops. First you fix x, then you settle the inner part for this x,
and only then you go to the next x. GATE tests three things about them: the order, the negation, and the meaning.

:::machine{#fig-inner spec="dm-02-inner-first" depth="quick"}
:::

## ∀∃ against ∃∀

**Spot it:** two options with the same quantifiers in a different order, or “one for each” against “one for all”.

:::machine{#fig-order spec="dm-02-order" depth="quick"}
:::

In $\forall x\,\exists y$ the y is chosen **after** x, so it may change with x. In $\exists y\,\forall x$ one y is fixed
first and must serve every x.

**Rule:** $\exists y\,\forall x\,R \to \forall x\,\exists y\,R$ is always true. The other direction can fail. Two
quantifiers of the **same** kind may be swapped.

::::example{#ex-inverse level="medium" title="x + y = 0 over the integers" depth="quick"}
Are $\forall x\,\exists y\,(x + y = 0)$ and $\exists y\,\forall x\,(x + y = 0)$ true?

:::step{why="y is chosen after x, so it may use x."}
Take $y = -x$. The first is **true**.
:::

:::step{why="Now y is fixed first, and x moves."}
$x = 0$ needs $y = 0$, and $x = 1$ needs $y = -1$. No single y does both, so the second is **false**.
:::

:::answer
True, then false.
:::
::::

:::trick{#trick-function title="Write y as a function of x" depth="quick"}
For $\forall x\,\exists y$ look for a formula $y = f(x)$. For $\exists y\,\forall x$ the formula may not contain x: look for a constant.

- **Works when:** the domain is numbers and the inner part is an equation or a comparison.
- **Fails when:** $f(x)$ falls outside the domain. $y = x - 1$ is no natural number for $x = 0$.
- **Example:** $\forall x\,\exists y\,(y > x)$: $y = x + 1$ works. No constant is above every x, so $\exists y\,\forall x\,(y > x)$ is false.
:::

:::trick{#trick-picks-last title="Who chooses last is stronger" depth="quick"}
Read $\forall$ as an opponent and $\exists$ as yourself. You want to choose last, knowing x.

- **Works when:** two formulas differ only in the order: the one where $\exists$ comes later is easier to make true.
- **Fails when:** the opponent still moves after you, as in $\forall x\,\exists y\,\forall z$. Your y may use x and must survive every z.
- **Example:** you can always name a larger number after hearing x. You cannot name one before.
:::

::::example{#ex-smaller view="row" level="easy" title="Is there always a smaller one?" adds="the smallest element breaks ∀∃ with <" depth="quick"}
Over the natural numbers from 1: is $\forall x\,\exists y\,(y < x)$ true? And with $\le$?

:::step{why="One x without a partner is enough to break ∀."}
$x = 1$ has no smaller number. **False.**
:::

:::step{why="With ≤ the number itself is allowed."}
Take $y = x$. **True.**
:::

:::answer
False, then true.
:::

:::machine{#fig-smaller spec="dm-02-ex-smaller" depth="quick"}
:::
::::

::::example{#ex-one-for-all view="row" level="medium" title="A y that serves every x" adds="∃∀ is true when a special element exists" depth="quick"}
Over $1, 2, 3, \dots$ find a y for each: $y \mid x$ for all x; $y \cdot x = x$ for all x; $y + x = x$ for all x.

:::step{why="y is fixed first, so test it against a small and a large x."}
1 divides every number, and $1 \cdot x = x$.
:::

:::step{why="y + x = x forces y = 0."}
0 is not in this domain, so the third is false.
:::

:::answer
$y = 1$, $y = 1$, and none. With 0 in the domain the third is true.
:::

:::machine{#fig-one-for-all spec="dm-02-ex-one-for-all" depth="quick"}
:::
::::

::::example{#ex-same-kind view="row" level="medium" title="Two of the same kind" adds="∀∀ and ∃∃ may be swapped in every world" depth="quick"}
Is $\forall x\,\forall y\,R(x, y) \leftrightarrow \forall y\,\forall x\,R(x, y)$ valid? And with $\exists\,\exists$?

:::step{why="Rows first or columns first, the same cells are visited."}
Both sides of the first ask that every cell is marked. Both sides of the second ask for one marked cell.
:::

:::answer
Both are valid.
:::

:::machine{#fig-same-kind spec="dm-02-ex-same-kind" depth="quick"}
:::
::::

::::example{#ex-count-order view="row" level="gate" title="How often does the order matter?" adds="count the relations with ∀∃ true and ∃∀ false" depth="quick"}
On two elements there are $2^4 = 16$ relations. For how many is $\forall x\,\exists y\,R$ true and
$\exists y\,\forall x\,R$ false?

:::step{why="Each row needs a mark: 3 of its 4 patterns have one."}
$\forall x\,\exists y$: $3 \cdot 3 = 9$ relations.
:::

:::step{why="Leave out the relations where neither column is full: 3 · 3 of them."}
$\exists y\,\forall x$: $16 - 9 = 7$ relations, and each of them is among the 9.
:::

:::answer
$9 - 7 = $ **2**: the two with one mark per row, in different columns.
:::

:::machine{#fig-count-order spec="dm-02-ex-count-order" depth="quick"}
:::
::::

:::practice{id="nx-dm-02-02-q11" view="row" title="Constant or function?" depth="quick"}
:::

## Push the negation in

**Spot it:** “which is the negation of …”, “which is not equivalent to $\lnot\exists x\,(\dots)$”.

:::machine{#fig-push spec="dm-02-push-not" depth="quick"}
:::

**Rule:** $\lnot\forall$ becomes $\exists\lnot$, $\lnot\exists$ becomes $\forall\lnot$. The order of the variables stays.
Inside, $\lnot(P \to Q)$ is $P \land \lnot Q$.

Now finish one yourself:

:::machine{#fig-task-negate spec="dm-02-task-negate" depth="quick"}
:::

::::example{#ex-not-rule level="medium" title="A rule with one exception" depth="quick"}
Negate “every file has a backup that is newer”: $\forall x\,(F(x) \to \exists y\,(B(y, x) \land N(y, x)))$.

:::step{why="¬∀ turns into ∃¬, and a broken implication has a true left side."}
$\exists x\,(F(x) \land \lnot\exists y\,(B(y, x) \land N(y, x)))$
:::

:::step{why="¬∃ turns into ∀¬, and ¬(B ∧ N) is B → ¬N."}
$\exists x\,(F(x) \land \forall y\,(B(y, x) \to \lnot N(y, x)))$
:::

:::answer
Some file has no newer backup: each of its backups is not newer.
:::
::::

:::trick{#trick-flip-kinds title="Same variables, other quantifiers" depth="quick"}
Compare only the front first. The negation has the same variables in the same order, and **each** quantifier flipped.

- **Works when:** all quantifiers stand at the front, or follow each other through the formula.
- **Fails when:** the option keeps the ¬ outside, as in $\lnot(\forall x\,\exists y\,\dots)$. Then nothing is flipped.
- **Example:** the negation of $\forall x\,\exists y\,\forall z$ starts with $\exists x\,\forall y\,\exists z$. Strike the rest.
:::

:::trick{#trick-arrow-gone title="The negated arrow turns into ∧" depth="quick"}
Each $\to$ that the ¬ goes through becomes $\land$: the left side stays as it is, the right side is negated.

- **Works when:** the arrow lies on the path of the ¬.
- **Fails when:** the arrow stands inside a left side. The ¬ never reaches it, so it stays an arrow.
- **Example:** $\lnot\forall x\,(S(x) \to P(x))$ is $\exists x\,(S(x) \land \lnot P(x))$. An option with $\exists x\,(S(x) \to \dots)$ is out.
:::

::::example{#ex-not-friend view="row" level="easy" title="Not everyone has a friend" adds="the ¬ passes two quantifiers" depth="quick"}
Push the ¬ in: $\lnot\forall x\,\exists y\,F(x, y)$.

:::step{why="Passing ∀x turns it into ∃x."}
$\exists x\,\lnot\exists y\,F(x, y)$
:::

:::step{why="Passing ∃y turns it into ∀y."}
$\exists x\,\forall y\,\lnot F(x, y)$
:::

:::answer
Somebody has no friend at all.
:::

:::machine{#fig-not-friend spec="dm-02-ex-not-friend" depth="quick"}
:::
::::

::::example{#ex-not-some view="row" level="medium" title="From ∧ back to →" adds="under ∀ the result is best written with →" depth="quick"}
Push the ¬ in: $\lnot\exists x\,(S(x) \land B(x))$, and write the result with an arrow.

:::step{why="¬(S ∧ B) is ¬S ∨ ¬B, and ¬S ∨ ¬B is S → ¬B."}
$\forall x\,(\lnot S(x) \lor \lnot B(x))$ is $\forall x\,(S(x) \to \lnot B(x))$.
:::

:::answer
$\forall x\,(S(x) \to \lnot B(x))$, which is also $\forall x\,(B(x) \to \lnot S(x))$. GATE offers any of the three.
:::

:::machine{#fig-not-some spec="dm-02-ex-not-some" depth="quick"}
:::
::::

::::example{#ex-not-unique view="row" level="medium" title="Not exactly one" adds="the negation of ∃! is “none or two”" depth="quick"}
Negate $\exists x\,(P(x) \land \forall y\,(P(y) \to y = x))$.

:::step{why="∃ flips, and ¬(P ∧ …) is written as P → ¬(…)."}
$\forall x\,(P(x) \to \lnot\forall y\,(P(y) \to y = x))$
:::

:::step{why="∀y flips, and the arrow turns into ∧."}
$\forall x\,(P(x) \to \exists y\,(P(y) \land y \ne x))$
:::

:::answer
Whoever has $P$ is not alone: nobody has it, or at least two do.
:::

:::machine{#fig-not-unique spec="dm-02-ex-not-unique" depth="quick"}
:::
::::

::::example{#ex-not-limit view="row" level="gate" title="Three quantifiers and an arrow" adds="three flips, and the letters mean nothing to you" depth="quick"}
Negate $\forall e\,\exists d\,\forall x\,(N(x, d) \to C(x, e))$.

:::step{why="The ¬ passes the three quantifiers one after the other."}
$\exists e\,\forall d\,\exists x\,\lnot(N(x, d) \to C(x, e))$
:::

:::step{why="The arrow turns into ∧ and its right side is negated."}
$\exists e\,\forall d\,\exists x\,(N(x, d) \land \lnot C(x, e))$
:::

:::answer
This is how “f is not continuous” is written in calculus. You need no calculus to get it.
:::

:::machine{#fig-not-limit spec="dm-02-ex-not-limit" depth="quick"}
:::
::::

:::pyq{id="cse-2013-cs-47" view="row" title="Which is NOT equivalent?" tests="trick-arrow-gone" depth="quick"}
:::
:::pyq{id="cse-2009-cs-26" view="row" title="Four short formulas" tests="trick-flip-kinds" depth="quick"}
:::
:::pyq{id="it-2008-it-22" view="row" title="Negate a chain of arrows" tests="trick-arrow-gone,trick-flip-kinds" depth="quick"}
:::
:::pyq{id="it-2004-it-3" view="row" title="The same formula behind a ¬" tests="trick-arrow-gone" depth="quick"}
:::

:::note{#note-13-47 title="About GATE 2013" depth="quick"}
Options A and D both fail, so every answer got the marks. Nothing you learned is wrong.
:::
:::practice{id="nx-dm-02-02-q12" view="row" title="Every request gets an answer" depth="quick"}
:::

## Prove or break a claim

**Spot it:** “is it true that for all …”, “which options imply the conjecture”.

:::machine{#fig-claim spec="dm-02-claim" depth="quick"}
:::

**Rule:** one bad x **breaks** a $\forall$. One good x **proves** an $\exists$. A few good x never prove a $\forall$.

::::example{#ex-prime-poly level="medium" title="Always prime?" depth="quick"}
Claim: $n^2 + n + 1$ is prime for every $n \ge 1$.

:::step{why="A ∀ falls with one bad n, so try small ones in order."}
$n = 1, 2, 3$ give 3, 7, 13: all prime.
:::

:::step{why="Three good cases settle nothing, so go on."}
$n = 4$ gives $21 = 3 \cdot 7$.
:::

:::answer
**False**, with counterexample $n = 4$.
:::
::::

:::trick{#trick-what-breaks title="Ask what would break it" depth="quick"}
Write the bad case of $\forall x\,(P(x) \to Q(x))$: an x with $P$ and without $Q$. Look only there.

- **Works when:** the claim is a $\forall$, also when it has an arrow inside.
- **Fails when:** the claim starts with $\exists$. One x that does not work says nothing; you must exclude them all.
- **Example:** “every x with $x \mid 6$ is at most 3”: go through the divisors 1, 2, 3, 6. The 6 breaks it.
:::

:::trick{#trick-imply-all title="Only “all x” can give “all x”" depth="quick"}
The conclusion speaks about every x with $P$. A premise about **one** x is too weak. Strike options that start with $\exists x$.

- **Works when:** the conclusion is $\forall x\,(P(x) \to \dots)$ with $P$ and the rest left open.
- **Fails when:** the one element serves all, as in $\exists y\,\forall x$. That is a premise about all x, so keep it.
- **Example:** “some student passed” does not give “every student passed”.
:::

::::example{#ex-no-half view="row" level="easy" title="No x with x + x = 5" adds="to break ∃ you must exclude every x" depth="quick"}
Over the natural numbers, is $\exists x\,(x + x = 5)$ true?

:::step{why="Trying a few x is not enough; give a reason that covers all."}
$x + x$ is even for every x, and 5 is odd.
:::

:::answer
**False.** Over the rational numbers it is true, with $x = 5/2$.
:::

:::machine{#fig-no-half spec="dm-02-ex-no-half" depth="quick"}
:::
::::

::::example{#ex-nothing view="row" level="medium" title="A premise that empties the claim" adds="if no x has P, every claim about all P is true" depth="quick"}
Does $\lnot\exists x\,P(x)$ imply $\forall x\,(P(x) \to \exists y\,Q(x, y))$?

:::step{why="The bad case needs an x with P."}
There is no such x, so there is no bad case.
:::

:::answer
**Yes**, whatever $Q$ is.
:::

:::machine{#fig-nothing spec="dm-02-ex-nothing" depth="quick"}
:::
::::

::::example{#ex-partner view="row" level="medium" title="A partner for every number" adds="the domain decides: one claim, three domains" depth="quick"}
Is $\forall x\,\exists y\,(x + y = 7)$ true over $\{1, \dots, 6\}$, over $1, 2, 3, \dots$, and over the integers?

:::step{why="The only possible partner is y = 7 − x."}
From 1 to 6 it is again a number from 1 to 6: **true**.
:::

:::step{why="For x = 7 the partner is 0."}
0 is not in the second domain: **false**. Over the integers $7 - x$ always exists: **true**.
:::

:::answer
True, false, true.
:::

:::machine{#fig-partner spec="dm-02-ex-partner" depth="quick"}
:::
::::

::::example{#ex-ladder view="row" level="gate" title="What does one full column give?" adds="which of the four orders follow from which" depth="quick"}
Given $\exists y\,\forall x\,R(x, y)$. Which follow: $\forall x\,\exists y\,R$, $\exists x\,\exists y\,R$, $\forall x\,\forall y\,R$?

:::step{why="The y of the full column serves every row."}
$\forall x\,\exists y\,R$ follows, and so does $\exists x\,\exists y\,R$.
:::

:::step{why="The other columns may be empty."}
$\forall x\,\forall y\,R$ does not follow.
:::

:::answer
The first two.
:::

:::machine{#fig-ladder spec="dm-02-ex-ladder" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-16" view="row" title="Geetha's conjecture" tests="trick-imply-all" depth="quick"}
:::
:::practice{id="nx-dm-02-02-q13" view="row" title="Which claims can one x settle?" depth="quick"}
:::
:::practice{id="nx-dm-02-02-q14" view="row" title="Break it as early as possible" depth="quick"}
:::

## What does this formula say?

**Spot it:** a formula with one free variable x and the words “means that x is …”.

Feed it numbers. The ones that pass tell you the name:

:::machine{#fig-says spec="dm-02-says" depth="quick"}
:::

**Rule:** a formula with a free x is a **test on x**. Put in a few values, then name the set that passes.

::::example{#ex-free level="easy" title="Which variable is free?" depth="quick"}
In $\exists y\,(x = y \cdot y) \land \forall z\,(z \ge 1)$, which variable can you feed?

:::step{why="y and z stand under their own quantifier."}
Only $x$ has no quantifier.
:::

:::answer
x. Over $1, 2, 3, \dots$ the formula says “x is a perfect square”.
:::
::::

:::trick{#trick-feed title="Feed it 1, a prime, a composite" depth="quick"}
Put $x = 1$, $x = 2$ (or 3) and $x = 4$ (or 6) into the formula. Compare with what each option promises for these numbers.

- **Works when:** the formula speaks about divisors or products.
- **Fails when:** the domain has negative numbers: then −1 divides everything too. Test one negative number first.
- **Example:** a formula that is F at 1, T at 2 and F at 4 says “prime”.
:::

:::trick{#trick-no-largest title="“Always a larger one” means no end" depth="quick"}
$\forall x\,\exists y\,(y > x \land \dots)$ says that the numbers with this property never stop. Look at the **largest** element of the domain.

- **Works when:** the domain is ordered and the inner part has $y > x$.
- **Fails when:** the condition on x is false at the largest element. A missing y does no harm there.
- **Example:** “after each prime comes a larger prime” breaks in $\{1, \dots, 100\}$ at 97.
:::

::::example{#ex-says-least view="row" level="easy" title="x divides everything" adds="a ∀ inside names one special number" depth="quick"}
Over $1, 2, 3, \dots$: which x satisfy $\forall y\,(x \mid y)$?

:::step{why="x must divide y = 1 as well."}
Only 1 divides 1, and 1 divides every number.
:::

:::answer
$x = 1$ only.
:::

:::machine{#fig-says-least spec="dm-02-ex-says-least" depth="quick"}
:::
::::

::::example{#ex-says-composite view="row" level="medium" title="Two factors, neither of them 1" adds="leaving out y ≠ 1 lets every number pass" depth="quick"}
What does $\exists y\,\exists z\,(y \ne 1 \land z \ne 1 \land x = y \cdot z)$ say about x?

:::step{why="Feed it 1, 5 and 6."}
1 fails, 5 fails, $6 = 2 \cdot 3$ passes.
:::

:::step{why="y = z is allowed, as nothing forbids it."}
$4 = 2 \cdot 2$ passes too.
:::

:::answer
x is **composite**.
:::

:::machine{#fig-says-composite spec="dm-02-ex-says-composite" depth="quick"}
:::
::::

::::example{#ex-no-largest view="row" level="medium" title="Finite or infinite?" adds="one formula tells a finite set from an infinite one" depth="quick"}
Is $\forall x\,\exists y\,(y > x)$ true in $\{1, \dots, 100\}$? In all positive integers?

:::step{why="The largest element has nobody above it."}
$x = 100$ breaks it in the first set.
:::

:::step{why="Without a largest element y = x + 1 always works."}
It is true in the second.
:::

:::answer
False, then true.
:::

:::machine{#fig-no-largest spec="dm-02-ex-no-largest" depth="quick"}
:::
::::

::::example{#ex-pull-not view="row" level="gate" title="Put the formula into plain words" adds="move the ¬ to the front to get an easy sentence" depth="quick"}
$K(x, y)$: person x knows fact y. What does $\forall x\,\exists y\,\lnot K(x, y)$ say in short words?

:::step{why="Go backwards: ∃y ¬K is ¬∀y K, and ∀x ¬ is ¬∃x."}
$\forall x\,\exists y\,\lnot K(x, y)$ is $\lnot\exists x\,\forall y\,K(x, y)$.
:::

:::answer
“No one knows everything.” The figure goes the other way, from the words to the inner ¬.
:::

:::machine{#fig-pull-not spec="dm-02-ex-pull-not" depth="quick"}
:::
::::

:::pyq{id="cse-2019-cs-35" view="row" title="Which sets satisfy φ?" tests="trick-no-largest" depth="quick"}
:::
:::pyq{id="cse-2011-cs-30" view="row" title="A predicate about factors" tests="trick-feed" depth="quick"}
:::
:::pyq{id="cse-2010-cs-30" view="row" title="Fooling people" tests="ex-pull-not" depth="quick"}
:::

:::note{#note-19-35 title="About GATE 2019" depth="quick"}
The key counts all integers (S3) as satisfying φ. That reads “divides” for positive divisors. If negative divisors count, −1 passes the
left test, and no larger number passes the right one, so S3 fails.
:::
:::practice{id="nx-dm-02-02-q15" view="row" title="Exactly how many divisors?" depth="quick"}
:::
:::practice{id="nx-dm-02-02-q16" view="row" title="Which sets have a next element?" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- $\forall x\,\exists y$: y may change with x. $\exists y\,\forall x$: one y for all. The second gives the first.
- Quantifiers of the same kind may be swapped.
- Negate: flip every quantifier, keep the order, and $\lnot(P \to Q)$ is $P \land \lnot Q$.
- One bad x breaks $\forall$. One good x proves $\exists$.
- To read a formula, feed it 1, a prime and a composite.
- “Always a larger one” is false in a finite set.
:::

Next: [Laws, validity and what follows](lesson:quantifier-laws-validity).
