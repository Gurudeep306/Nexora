---
id: predicates-quantifiers
subject: dm
chapter: predicate-logic
title: From English to quantifiers
order: 1
prerequisites: [propositions-connectives]
pyq_topics: [dm/logic]
est_minutes: 40
difficulty: basic
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every formula, count and answer is worked out by _checks/dm/ch02_*.py."
  - "PYQs: src/gate/questions.json (dm/logic); every key derived again in _checks/dm/ch02_pyqs.py."
  - "Facts checked against Rosen, Discrete Mathematics and Its Applications, sections 1.4 and 1.5."
updated: "2026-12-23"
---

GATE gives you one English sentence and four formulas that look alike. Three of them say something else. By the end of
this lesson you can write the formula yourself, and you can refuse a wrong one with a world of two or three people.

## Two words: all and some

$P(x)$ is a sentence with a hole. Put an element in the hole and it becomes true or false. A quantifier fills the hole
from a whole **domain**.

:::machine{#fig-first spec="dm-02-first-big" depth="quick"}
:::

:::definition{#quant-def term="Quantifiers" depth="quick"}
$\forall x\,P(x)$ is true when **every** element of the domain has $P$. It is a long AND.

$\exists x\,P(x)$ is true when **at least one** has it. It is a long OR.
:::

Unless a question says otherwise, the domain is **not empty**, and “some” means one or more. A quantifier reaches over
the next piece only, so brackets decide: $\forall x\,(P(x) \to Q(x))$ is not $\forall x\,P(x) \to Q(x)$.

## All A are B, some A are B

**Spot it:** “all”, “every”, “each”, “any”, or “some”, “there is”, with one kind of thing and one property.

$S(x)$: x is a student. $K(x)$: x knows C. The domain holds everybody, students or not. Try the four formulas:

:::machine{#fig-all-some spec="dm-02-all-some" depth="quick"}
:::

$\forall$ with $\land$ says that **everybody is a student**. $\exists$ with $\to$ is true as soon as **one person is not
a student**. Neither is what you meant.

**Rule:** “all A are B” is $\forall x\,(A(x) \to B(x))$. “Some A are B” is $\exists x\,(A(x) \land B(x))$.

::::example{#ex-all level="medium" title="A longer class" depth="quick"}
Write “every prime greater than 2 is odd”. Use $P(x)$: prime, $G(x)$: greater than 2, $O(x)$: odd.

:::step{why="Everything that says which numbers are meant belongs to the class."}
The class is “prime and greater than 2”: $P(x) \land G(x)$.
:::

:::step{why="“Every” puts the class on the left of →."}
What is claimed about the class is $O(x)$.
:::

:::answer
$\forall x\,((P(x) \land G(x)) \to O(x))$
:::
::::

:::trick{#trick-outsider title="Bring in one outsider" depth="quick"}
Imagine one element **outside** the class A, and test each option on it.

- **Works when:** the options differ in $\to$ and $\land$. The outsider makes $\forall(A \land B)$ false and $\exists(A \to B)$ true, whatever the others do.
- **Fails when:** the options differ in $\land$ and $\lor$ inside the class. Then test an element that is in one class only.
- **Example:** “all students know C”, and a cat walks in. $\forall x\,(S \land K)$ is now false, though no student changed.
:::

:::trick{#trick-and-means-or title="“A and B are C” joins with ∨" depth="quick"}
Two plural nouns joined by “and” in front of the verb: write $(A(x) \lor B(x)) \to C(x)$.

- **Works when:** the sentence is about all of both kinds.
- **Fails when:** the words describe one thing with two properties: “rich and famous people” is $R(x) \land F(x)$.
- **Example:** “cats and dogs are animals” is $\forall x\,((C(x) \lor D(x)) \to A(x))$. Nothing is a cat and a dog.
:::

::::example{#ex-empty-class view="row" level="easy" title="No students at all" adds="“all” is true when there is nobody to check" depth="quick"}
Three people, none of them a student. Is “all students know C” true? Is “some student knows C” true?

:::step{why="The left side S(x) is false for each person."}
Every implication $S(x) \to K(x)$ is true, so the $\forall$ is **true**.
:::

:::step{why="∃ needs one person with both properties."}
Nobody has $S$, so the $\exists$ is **false**.
:::

:::answer
True, and false. So “all” does not give “some” when the class is empty.
:::

:::machine{#fig-empty-class spec="dm-02-ex-empty-class" depth="quick"}
:::
::::

::::example{#ex-two-subjects view="row" level="medium" title="Apples and mangoes are sweet" adds="∧ between two classes asks about nothing at all" depth="quick"}
Which one says it, and why is the other always true?

1. $\forall x\,((A(x) \land M(x)) \to S(x))$
2. $\forall x\,((A(x) \lor M(x)) \to S(x))$

:::step{why="No fruit is an apple and a mango."}
The left side of 1 is false for every x, so 1 is true even when every mango is sour.
:::

:::step{why="An apple makes A true, a mango makes M true."}
The left side of 2 is true for each of them, so each must be sweet.
:::

:::answer
**Formula 2.**
:::

:::machine{#fig-two-subjects spec="dm-02-ex-two-subjects" depth="quick"}
:::
::::

::::example{#ex-condition view="row" level="medium" title="A condition after the class" adds="“if” after the class may join it on the left" depth="quick"}
Write “students pass if they attend” in two ways. $S$: student, $A$: attends, $P$: passes.

:::step{why="First say who is meant, then what is claimed about them."}
The claim about a student is itself an implication: $\forall x\,(S(x) \to (A(x) \to P(x)))$.
:::

:::step{why="“If S, then if A, then P” needs both S and A before it promises P."}
$\forall x\,((S(x) \land A(x)) \to P(x))$
:::

:::answer
Both are right, and they are equivalent.
:::

:::machine{#fig-condition spec="dm-02-ex-condition" depth="quick"}
:::
::::

::::example{#ex-tell-apart view="row" level="gate" title="How often do the two “some” differ?" adds="count the worlds that tell two formulas apart" depth="quick"}
The domain is $\{a, b\}$. For how many of the 16 choices of $A$ and $B$ is $\exists x\,(A(x) \to B(x))$ true and
$\exists x\,(A(x) \land B(x))$ false?

:::step{why="The second formula is false when no element has both."}
Each element is one of three kinds: only A, only B, or neither. That gives $3^2 = 9$ worlds.
:::

:::step{why="A → B is false only for the kind “only A”."}
The first formula is false when both elements are “only A”: 1 world. $9 - 1 = 8$.
:::

:::answer
**8**
:::

:::machine{#fig-tell-apart spec="dm-02-ex-tell-apart" depth="quick"}
:::
::::

:::pyq{id="cse-2012-cs-13" view="row" title="Some real numbers are rational" tests="fig-all-some" depth="quick"}
:::
:::pyq{id="cse-2009-cs-23" view="row" title="Gold and silver ornaments" tests="trick-and-means-or" depth="quick"}
:::
:::pyq{id="cse-2006-cs-26" view="row" title="When do tigers and lions attack?" tests="trick-and-means-or" depth="quick"}
:::
:::practice{id="nx-dm-02-01-q11" view="row" title="Buses and trams on Sunday" depth="quick"}
:::

## Not all, none, only

**Spot it:** “not all”, “not every”, “none”, “no A is B”, “only A are B”.

People join a world one by one. Watch which sentences change:

:::machine{#fig-not-none spec="dm-02-not-none-only" depth="quick"}
:::

“Not all S are K” and “some S is not K” always change **together**: they are one sentence in two forms.

| Sentence | Formula |
|---|---|
| Not all A are B | $\exists x\,(A(x) \land \lnot B(x))$ |
| No A is B | $\lnot\exists x\,(A(x) \land B(x))$ |
| Only A are B | $\forall x\,(B(x) \to A(x))$ |

::::example{#ex-no level="easy" title="“No” in two forms" depth="quick"}
Write “no engineer is bored” with $\exists$ and with $\forall$.

:::step{why="“No” denies that there is one."}
$\lnot\exists x\,(E(x) \land B(x))$
:::

:::step{why="If nobody is both, then whoever is an engineer is not bored."}
$\forall x\,(E(x) \to \lnot B(x))$
:::

:::answer
Both. An option may show either one.
:::
::::

:::trick{#trick-there-is title="Say it with “there is”" depth="quick"}
Say the sentence with “there is an A that …” or “there is no A that …”. Then write $\exists(A \land \dots)$ or $\lnot\exists(A \land \dots)$.

- **Works when:** the sentence starts with “not all”, “not every”, “none” or “no”.
- **Fails when:** you read “not all” as “none”. “Not all are cold” leaves room for a cold one; “none is cold” does not.
- **Example:** “not every bird flies”: there is a bird that does not fly, $\exists x\,(B(x) \land \lnot F(x))$.
:::

:::trick{#trick-only title="“Only” turns the arrow round" depth="quick"}
“Only A are B” is “all B are A”. The noun after **only** goes to the right of $\to$.

- **Works when:** “only” stands in front of the class, as in “only members vote”.
- **Fails when:** the sentence is “the only A is B”. That speaks about exactly one A.
- **Example:** “only members vote” is $\forall x\,(V(x) \to M(x))$. A member may stay at home.
:::

::::example{#ex-none-two-ways view="row" level="easy" title="Are the two forms really equal?" adds="none can be written with ∀ and with ∃" depth="quick"}
Show that $\forall x\,(B(x) \to \lnot M(x))$ and $\lnot\exists x\,(B(x) \land M(x))$ agree.

:::step{why="An implication fails when its left side is true and its right side is false."}
The first is false exactly when some x has $B$ and $M$.
:::

:::step{why="That is what the ∃ in the second one looks for."}
The second is false exactly then too.
:::

:::answer
They agree in every world.
:::

:::machine{#fig-none-two-ways spec="dm-02-ex-none-two-ways" depth="quick"}
:::
::::

::::example{#ex-only view="row" level="medium" title="Only members vote" adds="“only” allows a member who does not vote" depth="quick"}
Asha is a member and votes. Ravi is a member and does not vote. Is “only members vote” true?

:::step{why="The sentence asks something of voters only."}
$\forall x\,(V(x) \to M(x))$: the one voter, Asha, is a member.
:::

:::step{why="M(x) → V(x) would say that every member votes, and Ravi breaks that."}
The other direction is false, and it was never claimed.
:::

:::answer
**True.**
:::

:::machine{#fig-only spec="dm-02-ex-only" depth="quick"}
:::
::::

::::example{#ex-none-not-all view="row" level="medium" title="Does “none” give “not all”?" adds="between none and not all stands the empty class" depth="quick"}
If no A is B, must “not all A are B” be true?

:::step{why="“Not all” needs an A that is not B, so it needs an A."}
If there is an A, then it is not B, and “not all” is true.
:::

:::step{why="With no A at all, “no A is B” and “all A are B” are both true."}
Then “not all” is false.
:::

:::answer
**No.** It follows only when some A exists.
:::

:::machine{#fig-none-not-all spec="dm-02-ex-none-not-all" depth="quick"}
:::
::::

::::example{#ex-unless view="row" level="gate" title="No student passes unless registered" adds="“no A does B unless C” is A and B gives C" depth="quick"}
Write it yourself. A wrong choice is answered with a world that shows the difference.

:::machine{#fig-unless spec="dm-02-ex-unless" depth="quick"}
:::

:::step{why="“Unless” names the only way out."}
Take a student who passed. The sentence tells you one thing about this student: registered.
:::

:::answer
$\forall x\,((S(x) \land P(x)) \to R(x))$. It does not say that registered students pass.
:::
::::

:::pyq{id="cse-2014-1-cs-1" view="row" title="Not all that glitters" tests="trick-there-is" depth="quick"}
:::
:::pyq{id="cse-2014-3-cs-53" view="row" title="Rainy days and cold days" tests="trick-there-is" depth="quick"}
:::
:::pyq{id="cse-2013-cs-27" view="row" title="My friends are not perfect" tests="trick-there-is" depth="quick"}
:::
:::pyq{id="cse-2007-cs-22" view="row" title="Which one is not “not every”?" tests="fig-not-none" depth="quick"}
:::
:::practice{id="nx-dm-02-01-q12" view="row" title="Only graduates are eligible" depth="quick"}
:::

## Two quantifiers in one sentence

**Spot it:** two nouns and a verb between them: “every teacher is liked by some student”.

Draw the verb as a grid. The sentence then asks for a mark in every row, for one full row, or for one full column.

:::machine{#fig-two spec="dm-02-two-quantifiers" depth="quick"}
:::

**Rule:** go from the outside in. **Each class word keeps its own connective**: $\to$ after its $\forall$, $\land$ after
its $\exists$.

::::example{#ex-read level="medium" title="Every student has read some book" depth="quick"}
Use $S(x)$: student, $B(y)$: book, $R(x, y)$: x has read y.

:::step{why="The first word is “every student”: ∀ with →."}
$\forall x\,(S(x) \to \dots)$
:::

:::step{why="What is claimed about x is “some book was read by x”: ∃ with ∧."}
$\exists y\,(B(y) \land R(x, y))$
:::

:::answer
$\forall x\,(S(x) \to \exists y\,(B(y) \land R(x, y)))$. The book may differ from student to student.
:::
::::

:::trick{#trick-two-signs title="Check only the two connectives" depth="quick"}
Look at the sign right after each class: $\forall$ wants $\to$, $\exists$ wants $\land$. Strike every option that breaks one of them.

- **Works when:** each quantifier has its own class word, such as “some boy”, “all girls”.
- **Fails when:** two options pass. Then the order decides: may the second thing change with the first?
- **Example:** “some boy is taller than all girls”: $\exists x\,(B(x) \land \forall y\,(G(y) \to T(x, y)))$. One sign after each class.
:::

:::trick{#trick-depends title="May the second one change?" depth="quick"}
Ask: when the first person changes, may the other one change too? If yes, $\forall$ comes first. If one must serve all, its $\exists$ comes first.

- **Works when:** one noun has “every” and the other “some”.
- **Fails when:** you go by the order of the words. In “some student is liked by every teacher” one student serves all: $\exists$ first.
- **Example:** “every lock has a key”: another lock, another key. $\forall$ lock $\exists$ key.
:::

::::example{#ex-liked-by view="row" level="easy" title="Everyone is liked by someone" adds="“by” turns the grid: now the columns are asked" depth="quick"}
$L(x, y)$: x likes y. Write the sentence.

:::step{why="The person who is liked is the second place of L."}
“Everyone” is y, and the one who likes is x.
:::

:::step{why="Every column needs a mark, and the row may differ."}
$\forall y\,\exists x\,L(x, y)$
:::

:::answer
$\forall y\,\exists x\,L(x, y)$. The formula $\forall x\,\exists y\,L(x, y)$ says that everyone likes someone.
:::

:::machine{#fig-liked-by spec="dm-02-ex-liked-by" depth="quick"}
:::
::::

::::example{#ex-else view="row" level="medium" title="Known by everyone else" adds="“else” adds x ≠ y on the left of →" depth="quick"}
Write “there is a person whom everyone else knows”, with $R(x, y)$: x knows y.

:::step{why="One person must serve all, so ∃ comes first."}
$\exists y\,\forall x\,(\dots)$
:::

:::step{why="“Else” leaves out y itself: nobody is asked whether y knows y."}
$x \ne y \to R(x, y)$
:::

:::answer
$\exists y\,\forall x\,(x \ne y \to R(x, y))$
:::

:::machine{#fig-else spec="dm-02-ex-else" depth="quick"}
:::
::::

::::example{#ex-every-problem view="row" level="medium" title="Some student solved every problem" adds="the inner class brings its own connective" depth="quick"}
Choose the two connectives.

:::machine{#fig-every-problem spec="dm-02-ex-every-problem" depth="quick"}
:::

:::step{why="∃x with → would be true because of any x who is no student."}
After $S(x)$ stands $\land$.
:::

:::step{why="∀y with ∧ would say that everything is a problem."}
After $P(y)$ stands $\to$.
:::

:::answer
$\exists x\,(S(x) \land \forall y\,(P(y) \to R(x, y)))$
:::
::::

::::example{#ex-no-every view="row" level="gate" title="No student likes every lecture" adds="“no … every …” becomes ∀ ∃ with ¬ inside" depth="quick"}
x runs over students and y over lectures. Write it with the ¬ next to $L(x, y)$.

:::step{why="“No” denies that there is a full row."}
$\lnot\exists x\,\forall y\,L(x, y)$
:::

:::step{why="No row is full, so every row has an empty cell."}
$\forall x\,\exists y\,\lnot L(x, y)$
:::

:::answer
$\forall x\,\exists y\,\lnot L(x, y)$: each student dislikes some lecture. It is not “each student dislikes all”.
:::

:::machine{#fig-no-every spec="dm-02-ex-no-every" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-1" view="row" title="Knows nobody, known by everybody" tests="ex-else" depth="quick"}
:::
:::pyq{id="cse-2008-cs-30" view="row" title="An equivalent pushdown automaton" tests="trick-two-signs" depth="quick"}
:::
:::pyq{id="cse-2005-cs-41" view="row" title="Every teacher is liked" tests="trick-two-signs" depth="quick"}
:::
:::pyq{id="cse-2004-cs-23" view="row" title="Taller than all the girls" tests="trick-two-signs" depth="quick"}
:::

:::note{#note-08-30 title="About GATE 2008" depth="quick"}
As printed, the bracket of option A closes after $fsa(x)$, so the last x is free. Read $\forall x$ over the whole line.
:::
:::practice{id="nx-dm-02-01-q13" view="row" title="A server for every client" depth="quick"}
:::
:::practice{id="nx-dm-02-01-q14" view="row" title="Count the marks" depth="quick"}
:::

## Exactly one

**Spot it:** “exactly one”, “a unique”, “one and only one”, often written $\exists!$.

Two tests must pass: **at least one**, and **at most one**.

:::machine{#fig-exact spec="dm-02-exactly-one" depth="quick"}
:::

**Rule:** “exactly one y has $P$” is $\exists y\,[P(y) \land \forall z\,(P(z) \to z = y)]$.

::::example{#ex-even-prime level="medium" title="Exactly one even prime" depth="quick"}
$Q(x)$: x is an even prime. Write “there is exactly one even prime”.

:::step{why="At least one: name it."}
$\exists y\,(Q(y) \land \dots)$
:::

:::step{why="At most one: whatever has the property is that y."}
$\forall z\,(Q(z) \to z = y)$
:::

:::answer
$\exists y\,(Q(y) \land \forall z\,(Q(z) \to z = y))$
:::
::::

:::trick{#trick-zero-one-two title="Feed it none, one and two" depth="quick"}
Test each option on a row with no mark, one mark and two marks. Only F, T, F means “exactly one”.

- **Works when:** each option speaks about one row, or about every row in the same way.
- **Fails when:** you stop after “one mark”. “At least one” and “at most one” pass that test too.
- **Example:** $\exists y\,P(y)$ gives F, T, T: it accepts two marks.
:::

::::example{#ex-at-most view="row" level="easy" title="At most one" adds="“at most one” is also true when there is none" depth="quick"}
What does $\forall x\,\forall y\,((P(x) \land P(y)) \to x = y)$ say?

:::step{why="Two different elements with P would make the left side true and the right side false."}
No two different elements have $P$.
:::

:::step{why="With no P at all the left side is never true."}
A world without $P$ passes.
:::

:::answer
**At most one** element has $P$. Join it with $\exists x\,P(x)$ to get exactly one.
:::

:::machine{#fig-at-most spec="dm-02-ex-at-most" depth="quick"}
:::
::::

::::example{#ex-one-iff view="row" level="medium" title="Exactly one with a single ↔" adds="one ↔ can hold both tests" depth="quick"}
Does $\exists y\,\forall z\,(P(z) \leftrightarrow z = y)$ say “exactly one”?

:::step{why="Read ↔ from right to left with z = y."}
$y = y$ is true, so $P(y)$ is true: at least one.
:::

:::step{why="Read it from left to right."}
Whatever has $P$ is y: at most one.
:::

:::answer
**Yes.**
:::

:::machine{#fig-one-iff spec="dm-02-ex-one-iff" depth="quick"}
:::
::::

::::example{#ex-one-each view="row" level="medium" title="One chair each, or one chair for all?" adds="exactly one per row says nothing about the columns" depth="quick"}
$R(x, y)$: student x sits on chair y. All three students sit on chair 1. Is $\forall x\,\exists! y\,R(x, y)$ true?

:::step{why="The formula looks at one row at a time."}
Each row has one mark, so each row passes.
:::

:::answer
**Yes.** To forbid sharing, add “exactly one per column”, or at most one.
:::

:::machine{#fig-one-each spec="dm-02-ex-one-each" depth="quick"}
:::
::::

::::example{#ex-functions view="row" level="gate" title="How many relations pass?" adds="∀x ∃!y R(x, y) is the definition of a function" depth="quick"}
The domain has 3 elements. How many relations $R$ satisfy $\forall x\,\exists! y\,R(x, y)$?

:::step{why="Each row must have exactly one mark, and it may be in any column."}
3 choices for each row.
:::

:::step{why="The rows are chosen independently."}
$3 \cdot 3 \cdot 3 = 27$
:::

:::answer
**27**, the number of functions from the domain to itself.
:::

:::machine{#fig-functions spec="dm-02-ex-functions" depth="quick"}
:::
::::

:::pyq{id="cse-2025-1-cs-38" view="row" title="Everyone has exactly one mother" tests="fig-exact,trick-zero-one-two" depth="quick"}
:::
:::practice{id="nx-dm-02-01-q15" view="row" title="Which ones say exactly one?" depth="quick"}
:::
:::practice{id="nx-dm-02-01-q16" view="row" title="One mark in every row" depth="quick"}
:::

:::summary{title="On one screen" depth="quick"}
- **All A are B:** $\forall x\,(A \to B)$. **Some A are B:** $\exists x\,(A \land B)$.
- “A and B are C” is $(A \lor B) \to C$.
- **Not all:** $\exists x\,(A \land \lnot B)$. **None:** $\lnot\exists x\,(A \land B)$. **Only A are B:** $\forall x\,(B \to A)$.
- Two quantifiers: a mark in every row, one full row, or one full column. Each class keeps its own connective.
- “Everyone else” puts $x \ne y$ on the left of $\to$.
- **Exactly one** is at least one and at most one. Test with none, one and two.
:::

Next: [Order, negation and reading formulas](lesson:nested-quantifiers).
