---
id: closure
subject: dbms
chapter: functional-dependencies
title: The closure of a set of attributes
order: 4
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every closure, key and count is worked out from the definition by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch07_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (functional dependencies, attribute closure)."
updated: "2026-12-29"
---

You type a ticket number into the railway's website, and the train, the seat, the class and the fare appear by themselves. You did not
type them. How did the program know which boxes it may fill, and which ones it must ask you for?

:::why{#why}
- **The problem:** A table has 6 columns and a short list of dependencies. You want to know whether one column fixes another one that the list does not
  mention together with it.
- **The obvious way:** Derive new dependencies with Armstrong's axioms until the one you want turns up.
- **Where it hurts:** Six columns already allow $2^6 \times 2^6 = 4096$ dependencies. You may write down pages of true ones and never meet yours, and then you still do not
  know if it is false.
- **The idea:** Do not collect dependencies. Take one starting set and collect the **attributes** it reaches. There are only 6, so it stops soon.
:::

:::terms{#terms}
- **Attribute:** A column of a table, such as `train_no`. In exam questions it is one letter.
- **Functional dependency $X \to Y$:** Two rows that agree in $X$ always agree in $Y$ too. We say “$X$ gives $Y$”.
- **Closure $X^+$:** Everything that $X$ gives, directly or in several steps. $X$ itself is part of it.
- **Superkey:** A set of attributes that gives every column of the table.
- **Candidate key:** A superkey with nothing to spare. Take any attribute out and it is no superkey any more.
:::

## A form that fills itself

The railway knows four facts about its tickets:

- `pnr → train_no, seat_no`: a ticket is for one seat in one train.
- `train_no → tname`: a train has one name.
- `train_no, seat_no → class`: a seat of a train belongs to one class.
- `train_no, class → amount`: in one train, a class has one fare.

Watch what the program can fill in when you give it a ticket number. Then give it less.

:::machine{#fig-form spec="dbms-07-form" depth="quick"}
:::

- No fact says `pnr → amount`. The program still knows the fare, because it goes **step by step**: first the train and the seat, then the class, then the fare.
- The train alone fills one more box and then stops. It has many seats, so it cannot tell which class you mean.

## From one arrow to the full bag

Build the method yourself. Each try fails at one place, and the repair is the next try.

1. **Look into the list.** Is `pnr → amount` written there? *Fails:* it is not, and it is true all the same.
2. **Follow one arrow after the other.** `pnr` gives `seat_no`. Go on from there. *Fails:* `class` needs `train_no` **and** `seat_no`. Following single arrows, you lose
   what you had before.
3. **Keep everything you have found in a bag.** An arrow fires when its **whole** left side is in the bag. *Fails:* an arrow that you skipped may fire later, after
   something new came in.
4. **So go through the list again after every success.** Stop when one full round adds nothing.

What is in the bag at the end is the **closure**. Why may you trust it? Look at what a dependency says about two rows:

:::machine{#fig-agree spec="dbms-07-agree" depth="quick"}
:::

Each step is **forced**: the rows agree here, so they must agree there. Where nothing is forced, the rows are free to differ, and the last step
shows a table that breaks no rule. So the bag holds everything that $X$ gives, and nothing else.

:::proof{#why-exact of="both halves: nothing false, and nothing missing" depth="deep"}
**Nothing false.** Two rows that agree in $X$ agree in everything in the bag. That is true at the start, and each arrow $L \to R$ that fires keeps it true:
$L$ is in the bag, so the rows agree in $L$, hence in $R$.

**Nothing missing.** Let $A$ be outside $X^+$. Build two rows that agree exactly in $X^+$ and differ everywhere else. Take any dependency $L \to R$ of the list. If $L$ lies
inside $X^+$, then $R$ does too, or the walk would not have stopped, so the rows agree in $R$. If $L$ does not lie inside, the rows differ in $L$, and the
dependency asks for nothing. So this table is legal, and its rows agree in $X$ but not in $A$: $X \to A$ does not follow.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A bag and a list of machines. Each machine says what it needs and what it makes. It runs when all of that is in the bag, and nothing
is used up. When no machine can add anything new, the bag is the closure.
:::

:::world{#world}
- **PostgreSQL:** Group by the primary key of a table, and you may show its other columns without grouping by them. The database knows that the key gives them.
- **Splitting a table:** Every normal form of the next chapter asks “is this left side a superkey?”. The answer is always one closure.
- **A form on a website:** Which boxes to ask for, and which to look up, is the question of this lesson.
- **Not from the rows:** A closure uses the stated dependencies. Rows that happen to agree today prove nothing about tomorrow.
:::

## Does this dependency follow?

**Picture it:** a colleague says “the room gives the teacher, so we need not store the teacher”. Nobody wrote that rule down. Before you delete a column, you want
to know if it really follows from the rules that you have.

- You do not need a proof with axioms. Put the left side into the bag and fill it.
- If the right side is in the bag at the end, the dependency follows. If not, it does not.

:::machine{#fig-follow spec="dbms-07-follow" depth="quick"}
:::

:::note{#rule-follows title="Rule: a dependency follows when the bag holds its right side" depth="quick"}
$$X \to Y \;\Longleftrightarrow\; Y \subseteq X^+$$

Read it as: $X \to Y$ follows from the list exactly when $Y$ is inside. The sign $\subseteq$ means that **all** of $Y$ is inside. One closure answers this for every $Y$ at once.
:::

::::example{#ex-follows level="medium" title="Three steps to F" depth="quick"}
$F = \{DE \to F,\; A \to D,\; C \to E\}$. Does $AC \to F$ follow?


:::step{why="Every set gives itself."}
$\{A, C\}$
:::

:::step{why="$DE \to F$ has to wait. The next two can fire."}
$A$ gives $D$, $C$ gives $E$: $\{A, C, D, E\}$
:::

:::step{why="Go through the list again: now both $D$ and $E$ are there."}
$DE$ gives $F$
:::

:::answer
$(AC)^+ = ACDEF$ holds $F$, so it **follows**.
:::
::::

Now you: fill the bag in your head, then choose.

:::machine{#fig-inside spec="dbms-07-inside" depth="quick"}
:::

**Spot it:** “can be inferred”, “is implied by”, “does not hold”, or a line such as $\{CF\}^+ = \dots$ in the options.

:::trick{#trick-who-gives-it title="Ask first who gives the goal" depth="quick"}
Look for the wanted attribute on the right sides. If it stands on none of them and not in $X$, it can never come in. Strike the option at once.


- **Works when:** no arrow ends at the attribute.
- **Fails when:** an arrow does end there. Then its left side must be reached too, so you still need the closure.
- **Example:** $A \to B$, $BC \to D$. Nothing gives $C$, so $AB \to C$ is false.
:::

:::trick{#trick-hardest-letter title="Test only the new letters" depth="quick"}
In $X \to Y$ strike every letter of $Y$ that is in $X$ already. Only the rest needs the closure.


- **Works when:** you shorten the **right** side.
- **Fails when:** you shorten the left side: from $AB \to C$ you do not get $A \to C$.
- **Example:** for $BD \to BE$ ask only whether $BD$ gives $E$.
:::

::::example{#ex-nothing-fires view="row" level="easy" title="Nothing fires" adds="a closure can be just the set itself" depth="quick"}
$F = \{A \to B,\; BC \to D\}$. What is $B^+$?


:::step{why="$A \to B$ ends at $B$. It does not start there."}
It does not fire.
:::

:::step{why="$BC \to D$ needs $C$ as well."}
It does not fire.
:::

:::answer
$B^+ = $ **B**. An arrow is never followed backwards.
:::

:::machine{#fig-x-nothing-fires spec="dbms-07-ex-nothing-fires" depth="quick"}
:::
::::

::::example{#ex-unlucky-order view="row" level="medium" title="An unlucky order" adds="an arrow that was skipped fires in a later round" depth="quick"}
$F$ is written as $D \to E$, $C \to D$, $B \to C$, $A \to B$. What is $A^+$, and how often do you go through the list from its first entry to its last?


:::step{why="In the first round only the last entry can fire."}
$\{A, B\}$
:::

:::step{why="Each further round lets one more fire."}
$C$ in round 2, $D$ in round 3, $E$ in round 4
:::

:::answer
$A^+ = $ **ABCDE**, after 4 rounds that add something. In the exam, jump to the arrow that can fire.
:::

:::machine{#fig-x-unlucky-order spec="dbms-07-ex-unlucky-order" depth="quick"}
:::
::::

::::example{#ex-one-by-one view="row" level="gate" title="One closure for each option" adds="each left side needs a closure of its own" depth="quick"}
$F = \{PQ \to R,\; S \to T,\; R \to S\}$. Which of $PQ \to T$, $PR \to T$ and $QS \to R$ follow?


:::step{why="$R$, then $S$, then $T$."}
$(PQ)^+ = PQRST$: yes
:::

:::step{why="$R$ is there already."}
$(PR)^+ = PRST$: yes
:::

:::step{why="$R$ needs $P$ and $Q$, and nothing gives $P$."}
$(QS)^+ = QST$: no
:::

:::answer
**The first two.**
:::

:::machine{#fig-x-one-by-one spec="dbms-07-ex-one-by-one" depth="quick"}
:::
::::

::::example{#ex-both-ways view="row" level="gate" title="Two sets with one closure" adds="equal closures mean that each set gives the other" depth="quick"}
$F = \{A \to B,\; B \to A,\; B \to C\}$. For how many pairs of single attributes $(X, Y)$ with $X \ne Y$ does $X \to Y$ hold?


:::step{why="Start with $A$, then with $B$. They reach each other."}
$A^+ = B^+ = ABC$
:::

:::step{why="No arrow starts at $C$."}
$C^+ = C$
:::

:::answer
$A \to B$, $A \to C$, $B \to A$ and $B \to C$: **4**.
:::
::::

:::pyq{id="cse-2021-2-cs-40" view="row" title="Which can be inferred?" tests="trick-hardest-letter" depth="quick"}
:::
:::pyq{id="cse-2006-cs-70" view="row" title="Four closures, one false" tests="trick-who-gives-it" depth="quick"}
:::
:::pyq{id="it-2005-cs-70" view="row" title="Which one is not implied?" tests="rule-follows" depth="quick"}
:::

:::note{#note-2006 title="GATE CSE 2006, Q70: a misprint" depth="quick"}
Option D of the 2006 question is false as printed as well: $(AB)^+$ is $ABCDG$, without $F$. It was meant to be the true closure, and the answer is C.
:::

:::practice{id="nx-dbms-07-04-q01" view="row" title="The size of a closure" depth="quick"}
:::
:::practice{id="nx-dbms-07-04-q02" view="row" title="Which dependencies follow?" depth="quick"}
:::
:::practice{id="nx-dbms-07-04-q03" view="row" title="One rule is taken away" depth="quick"}
:::

## Is this set a key?

**Picture it:** at the ticket desk you give your ticket number **and** your name. The clerk smiles: the ticket number alone would have done. Both together find you, but one of them
is not needed. A key must do two things:

- **It reaches everything.** One value of it leads to one full row.
- **Nothing in it is spare.** Without any one of its parts, something is lost.

:::machine{#fig-key spec="dbms-07-key" depth="quick"}
:::

:::note{#rule-key title="Rule: two tests for a candidate key" depth="quick"}
$$X^+ = R$$

$$(X - \{a\})^+ \ne R \;\text{ for each } a \in X$$

$R$ is the set of all attributes. The first test alone says **superkey**. For the second it is enough to take out **one** attribute at a time: a smaller set
never reaches more.
:::

::::example{#ex-circle level="medium" title="Two tests on a circle" depth="quick"}
$R(P, Q, S, T)$ with $PQ \to S$, $S \to T$, $T \to P$. Is $QS$ a candidate key?


:::step{why="First test: does it reach everything?"}
$S$ gives $T$, $T$ gives $P$: $(QS)^+ = PQST$
:::

:::step{why="Second test: leave $Q$ out, then $S$."}
$S^+ = PST$ misses $Q$, and $Q^+ = Q$
:::

:::answer
**Yes.** $QT$ and $PQ$ are keys too: on a circle each can stand in for the next.
:::
::::

**Spot it:** “Which of the following is a key?”, with four sets of letters as options. In GATE, “key” alone means a candidate key.

:::trick{#trick-only-left title="No arrow ends there: it is in every key" depth="quick"}
Collect the attributes that stand on **no** right side. Every key contains all of them, so strike each option that lacks one.


- **Works when:** you use it to strike options.
- **Fails when:** you stop there. These attributes alone may not reach everything: with $AB \to C$ and $C \to B$ only $A$ is certain, and $A^+ = A$.
- **Example:** $A \to B$, $BC \to D$: nothing gives $A$ or $C$, so $AD$ and $BC$ are out.
:::

:::trick{#trick-smallest-first title="Test the smallest option first" depth="quick"}
If a set reaches everything, every larger option that contains it is out: it has something to spare.


- **Works when:** a key or a candidate key is asked.
- **Fails when:** superkeys are asked. Then the larger sets are right as well.
- **Example:** $A \to B$, $B \to C$. $A$ reaches everything, so $AB$ and $AC$ are only superkeys.
:::

::::example{#ex-whole view="row" level="easy" title="One dependency only" adds="what nothing gives must be in the key" depth="quick"}
$R(A, B, C)$ with $A \to B$ only. What is the key?


:::step{why="All attributes together always reach everything."}
$ABC$ is a superkey.
:::

:::step{why="$A$ gives $B$, so $B$ is spare. Nothing gives $A$ or $C$."}
$(AC)^+ = ABC$
:::

:::answer
**AC**.
:::

:::machine{#fig-x-whole spec="dbms-07-ex-whole" depth="quick"}
:::
::::

::::example{#ex-spare view="row" level="medium" title="One attribute too many" adds="reaching everything is not enough" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $B \to C$, $C \to D$. Is $AC$ a candidate key?


:::step{why="First test."}
$(AC)^+ = ABCD$: a superkey
:::

:::step{why="Second test: leave $C$ out."}
$A^+ = ABCD$: still everything
:::

:::answer
**No.** The candidate key is $A$.
:::

:::machine{#fig-x-spare spec="dbms-07-ex-spare" depth="quick"}
:::
::::

::::example{#ex-two-keys view="row" level="gate" title="More than one right option" adds="a table can have several candidate keys" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $C \to A$. Which of $AB$, $BC$, $AC$ and $ABC$ are candidate keys?


:::step{why="Nothing gives $B$, so it is in every key."}
$AC$ is out.
:::

:::step{why="$AB$ gives the rest. $BC$ gives $A$, and then the rest."}
Both reach everything. $B^+ = B$, $A^+ = A$ and $C^+ = AC$ do not.
:::

:::step{why="$ABC$ contains $AB$."}
It is only a superkey.
:::

:::answer
**AB and BC**.
:::

:::machine{#fig-x-two-keys spec="dbms-07-ex-two-keys" depth="quick"}
:::
::::

::::example{#ex-timetable view="row" level="gate" title="A timetable" adds="the same two tests on real words" depth="quick"}
`plan(room, slot, teacher, course)`: a room holds one course in a slot, a course has one teacher, and a teacher is in one room in a slot. Is `{teacher, slot}` a candidate key?


:::step{why="Write the sentences as dependencies."}
`room, slot → course`, `course → teacher`, `teacher, slot → room`
:::

:::step{why="First test: `teacher` and `slot` give `room`, and then `course`."}
Everything is reached.
:::

:::step{why="Second test."}
`teacher` alone gives nothing, and `slot` alone gives nothing.
:::

:::answer
**Yes**. So are `{room, slot}` and `{course, slot}`.
:::
::::

:::pyq{id="cse-2014-1-cs-21" view="row" title="The key of ten attributes" tests="trick-only-left" depth="quick"}
:::
:::pyq{id="it-2006-cs-60" view="row" title="Which is a candidate key?" tests="trick-smallest-first" depth="quick"}
:::
:::pyq{id="cse-1999-a-24" view="row" title="Which pair is a key?" tests="trick-only-left" depth="quick"}
:::
:::practice{id="nx-dbms-07-04-q04" view="row" title="Which set is a candidate key?" depth="quick"}
:::
:::practice{id="nx-dbms-07-04-q05" view="row" title="True statements about a table" depth="quick"}
:::
:::practice{id="nx-dbms-07-04-q06" view="row" title="Count the attributes of the key" depth="quick"}
:::

## Try your own table

Type the dependencies of any question you meet, and a set to start with.

:::machine{#fig-lab spec="dbms-07-lab" depth="quick"}
:::

**Task:** write two dependencies on $A, B, C, D$ so that $A^+$ is everything and $B^+$ is only $B$.

:::summary{#summary title="On one screen" depth="quick"}
- Closure: start with $X$. An arrow fires when its **whole** left side is inside. Go round until a full round adds nothing.
- $X \to Y$ follows exactly when $Y \subseteq X^+$.
- Superkey: $X^+$ is every attribute. Candidate key: and nothing in $X$ is spare.
- On no right side: in every key.
- Never follow an arrow backwards, and never shorten a left side.
:::

Next: all candidate keys of a table, without trying every set.
