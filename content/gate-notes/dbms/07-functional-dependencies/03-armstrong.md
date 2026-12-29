---
id: armstrong
subject: dbms
chapter: functional-dependencies
title: Armstrong's axioms
order: 3
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch07_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-29"
---

The train number gives the station where the train starts. The code of a station gives its name. Nobody has written down that the train number gives the name of the station, and you are
sure of it all the same. What gives you the right to be sure?

:::why{#why}
- **The problem:** You have 3 written dependencies. You use a fourth one that seems to follow. A mistake here puts wrong data into a table with 10,000 rows.
- **The obvious way:** Trust your feeling. “$AB$ gives $C$, so $A$ will surely help to find $C$.”
- **Where it hurts:** Some feelings are right and some are false, and they look the same. A train and a class give one fare. The class alone does not.
- **The idea:** Agree on a few tiny steps that can never be wrong, and build everything from them. What cannot be built gets a table that breaks it.
:::

:::terms{#terms}
- **Axiom:** A step so small that we see its truth directly on two rows.
- **Implied:** $X \to Y$ holds in every table in which the given dependencies hold.
- **$F^+$:** All dependencies that are implied by the list $F$. This is a set of arrows, not a set of columns like $X^+$.
- **Counterexample:** One table that keeps everything given and breaks the claim.
- **Augment:** Write the same attributes on both sides. $XZ$ means $X$ and $Z$ together.
:::

## Three steps that cannot be wrong

Take two rows and look at what each step says about them. That is the whole reason why it is true.

:::machine{#fig-axioms spec="dbms-07-axioms" depth="quick"}
:::

- **Reflexivity:** A set gives each of its parts. If $Y \subseteq X$, then $X \to Y$.
- **Augmentation:** The same letters may join both sides. If $X \to Y$, then $XZ \to YZ$.
- **Transitivity:** The end of one arrow meets the start of the next. If $X \to Y$ and $Y \to Z$, then $X \to Z$.

They are named after William Armstrong, who published them in 1974.

## New rules out of the three

You want longer steps, because proofs in tiny steps are slow. Each longer rule has to be built once from the three. Then you may use it.

1. **Try to unite two arrows.** $X \to Y$ and $X \to Z$, so $X \to YZ$? *No axiom says it.* Bring both to a form that meets: $X \to XY$ and $XY \to YZ$.
2. **Try to split a right side.** $X \to YZ$, so $X \to Y$? $YZ$ gives its part $Y$. Then chain.
3. **Try to replace a part of a left side.** $WY \to Z$, and $X$ gives $Y$. So $WX$ gives $WY$, and that gives $Z$.

:::machine{#fig-union spec="dbms-07-union" depth="quick"}
:::

The three new rules are called **union**, **decomposition** and **pseudotransitivity**. They are useful, and they are not axioms.

:::proof{#complete of="completeness: the three axioms build whatever is true" depth="deep"}
**What they build is true.** Each axiom was checked on two rows, so a chain of them is true as well.

**What is true they build.** Let $X \to Y$ be true in every table that keeps $F$. The closure lesson shows that then every letter of $Y$ gets into the bag that starts with $X$. Follow
the bag: at the start $X \to X$ is reflexivity. If the bag is $S$ with $X \to S$, and an arrow $L \to R$ fires, then $L \subseteq S$. Augment it with $S$: $S \to SR$. Transitivity gives $X \to SR$. So
there is a proof for every state of the bag, and at the end for $X^+$. Reflexivity takes $Y$ out of it.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Three small tools and a wall. What stands on this side of the wall can be built with the tools. For each claim on the other side there is a table of two rows that says no. Nothing
stands on the wall itself.
:::

:::world{#world}
- **Query planners:** A database that knows `pid → name` can drop `name` from a sorting by `pid, name`. It uses chains of dependencies to see that.
- **Design tools:** They derive keys from a few stated dependencies, with a faster method that rests on these three steps.
- **Law and mathematics:** The same division of work: a few accepted steps, a proof for what follows, one counterexample for what does not.
:::

## Which rule is true?

**Picture it:** a friend shows you a shortcut: “If $AB \to C$, then $A \to C$.” It sounds fair. You do not argue. You take two rows and try to **break** it. If two rows do it, the discussion is over.

- Let the rows agree on the left side of the claim, and differ on its right side.
- Check that everything given survives. A given arrow is safe when the rows already differ on its left side.
- If the given arrows force the right side to be equal, no table can break the claim. It is true.

:::machine{#fig-rule spec="dbms-07-rule" depth="quick"}
:::

:::note{#rule-two-rows title="Rule: two rows decide" depth="quick"}
A claim $X \to Y$ is false exactly when a table of **two rows** keeps all that is given and breaks it. Only a claim with “or” may need more rows.
:::

::::example{#ex-break level="medium" title="Take something away on the left" depth="quick"}
Given: $AB \to C$ and $A \to C$. A student concludes $B \to C$. True?

:::step{why="The rows must agree in $B$ and differ in $C$."}
Row 1: $(0, 0, 0)$. Row 2: $(?, 0, 1)$
:::

:::step{why="$A \to C$ forbids equal $A$, since $C$ differs."}
Row 2: $(1, 0, 1)$
:::

:::step{why="The rows differ in $A$, so $AB \to C$ and $A \to C$ ask for nothing."}
Both are kept.
:::

:::answer
**False.** What $A$ can do says nothing about $B$.
:::
::::

**Spot it:** “which of the following is always true”, “implies”, with letters $X, Y, Z$ and no concrete table.

:::trick{#trick-grow-shrink title="Left may grow, right may shrink" depth="quick"}
More letters on the left and fewer on the right keep an arrow true. The other direction needs a proof.

- **Works when:** the claim differs from one given arrow only in that way.
- **Fails when:** the letter that leaves the left side is given by the rest: with $A \to B$ and $AB \to C$ you do get $A \to C$.
- **Example:** from $X \to YZ$: $XW \to Y$ is true at once.
:::

:::trick{#trick-differ title="Let the rows differ in as much as possible" depth="quick"}
To break $X \to Y$, take rows that agree only in the closure $X^+$ and differ in all else.

- **Works when:** a letter of $Y$ is outside $X^+$. Then this pair always works.
- **Fails when:** all of $Y$ is inside. Then the claim is true, and no pair exists.
- **Example:** $AB \to C$, claim $A \to C$: $A^+ = A$, so let $B$ and $C$ differ.
:::

::::example{#ex-same-target view="row" level="easy" title="Two arrows to one place" adds="arrows that end together say nothing about their starts" depth="quick"}
$A \to C$ and $B \to C$. Does $A \to B$ follow?

:::step{why="$A \to C$ forces the same $C$. Nothing forces $B$."}
Rows $(0, 0, 0)$ and $(0, 1, 0)$
:::

:::answer
**No.** Two passengers may live in the same city and still have different names.
:::

:::machine{#fig-x-same-target spec="dbms-07-ex-same-target" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="A letter that may leave" adds="a left side can shrink when the rest gives the missing letter" depth="quick"}
$A \to B$ and $AB \to C$. Does $A \to C$ follow?

:::step{why="Two rows that agree in $A$ agree in $B$."}
They agree in $AB$.
:::

:::step{why="Now $AB \to C$ applies."}
They agree in $C$.
:::

:::answer
**Yes.** $B$ was not needed on the left.
:::

:::machine{#fig-x-chain spec="dbms-07-ex-chain" depth="quick"}
:::
::::

::::example{#ex-four-claims view="row" level="gate" title="How many of four are true?" adds="mixed claims, each decided by one closure or one pair" depth="quick"}
How many hold always? (1) $X \to Y$ implies $XZ \to Y$. (2) $XY \to Z$ implies $X \to Z$ or $Y \to Z$. (3) $X \to Y$ and $Z \to W$ imply $XZ \to YW$. (4) $X \to Z$ and $Y \to Z$ imply $XY \to Z$.

:::step{why="The left side grew. In (3) both arrows fire from $XZ$. In (4) one arrow is enough."}
(1), (3) and (4) are true.
:::

:::step{why="Two rows can break only one half. Three can break both."}
(2) is false: $(0, 0, 0)$, $(0, 1, 1)$ and $(1, 0, 1)$ keep $XY \to Z$ and break both halves.
:::

:::answer
**3**. The “or” in (2) joins two claims, so each half needs its own pair of rows.
:::
::::

:::pyq{id="cse-2026-1-cs-20" view="row" title="Always true?" tests="trick-grow-shrink" depth="quick"}
:::
:::pyq{id="cse-2024-1-cs-34" view="row" title="Four implications" tests="trick-grow-shrink" depth="quick"}
:::
:::practice{id="nx-dbms-07-03-q01" view="row" title="Which claim can be broken?" depth="quick"}
:::
:::practice{id="nx-dbms-07-03-q02" view="row" title="Find the counterexample" depth="quick"}
:::
:::practice{id="nx-dbms-07-03-q03" view="row" title="Three claims" depth="quick"}
:::

## Which axioms does a proof need?

**Picture it:** you have a finished proof and three tools on the table. Somebody takes one tool away. Can you still build it? 

Look at **what must change** between the given arrows and the goal.

- A right side has to become **larger**: only augmentation can do that.
- Two given arrows have to work **together**: only transitivity uses two.
- A side has to become **smaller**: only reflexivity can drop letters.

:::machine{#fig-proof spec="dbms-07-proof" depth="quick"}
:::

:::note{#rule-needed title="Rule: necessary and sufficient" depth="quick"}
**Sufficient:** there is a proof with these axioms. **Necessary:** without any one of them there is none. Take the smallest set that is sufficient.
:::

::::example{#ex-shrink-left level="medium" title="From X → Y to XZ → Y" depth="quick"}
Prove $XZ \to Y$ from $X \to Y$, once without augmentation.

:::step{why="$X$ is a part of $XZ$: reflexivity."}
1\. $XZ \to X$
:::

:::step{why="Line 1 ends with $X$, and the given arrow starts with it: transitivity."}
2\. $XZ \to Y$
:::

:::answer
**Reflexivity and transitivity** are enough. With augmentation there is another proof: $XZ \to YZ$, then $YZ \to Y$. It is longer.
:::
::::

Now you: give each line of a proof its reason.

:::machine{#fig-reasons spec="dbms-07-reasons" depth="quick"}
:::

**Spot it:** “which axioms are needed to prove”, “necessary and sufficient”, or a numbered proof with missing reasons.

:::trick{#trick-what-changes title="Compare the goal with what is given" depth="quick"}
Ask three things: two arrows used? A right side larger than any given one? A letter dropped? Each yes names its axiom.

- **Works when:** you compare whole sides, as sets.
- **Fails when:** a letter can be dropped in two ways: for $XZ \to Y$ the letter $Z$ goes by reflexivity, and augmentation is not needed.
- **Example:** union: two arrows, larger right side, nothing dropped. So transitivity and augmentation.
:::

::::example{#ex-split-right view="row" level="easy" title="Split a right side" adds="a proof with one given arrow can need transitivity" depth="quick"}
$A \to BC$. Which axioms prove $A \to B$?

:::step{why="The letter $C$ has to go: reflexivity."}
$BC \to B$
:::

:::step{why="It must be joined to the given arrow: transitivity."}
$A \to BC$, $BC \to B$, so $A \to B$
:::

:::answer
**Reflexivity and transitivity.**
:::

:::machine{#fig-x-split-right spec="dbms-07-ex-split-right" depth="quick"}
:::
::::

::::example{#ex-name-the-rule view="row" level="medium" title="Name the rule" adds="longer rules are shortcuts for axioms" depth="quick"}
From $\textit{pin} \to \textit{city}$ and $\textit{city}, \textit{street} \to \textit{ward}$ someone concludes $\textit{pin}, \textit{street} \to \textit{ward}$. Which rule is it?

:::step{why="Inside the left side, `city` was replaced by `pin`, which gives it."}
$WY \to Z$, $X \to Y$, so $WX \to Z$
:::

:::answer
**Pseudotransitivity**, with $W =$ `street`. It is a derived rule, not an axiom.
:::
::::

::::example{#ex-pseudo view="row" level="gate" title="What pseudotransitivity needs" adds="test each axiom by leaving it out" depth="quick"}
Which axioms are necessary and sufficient to prove $AC \to D$ from $A \to B$ and $BC \to D$?

:::step{why="Bring $C$ along on both sides."}
$AC \to BC$: augmentation
:::

:::step{why="Meet the second arrow."}
$AC \to D$: transitivity
:::

:::step{why="Without the first no right side becomes $BC$. Without the second the arrows never meet."}
Both are needed.
:::

:::answer
**Augmentation and transitivity.**
:::

:::machine{#fig-x-pseudo spec="dbms-07-ex-pseudo" depth="quick"}
:::
::::

:::pyq{id="cse-2026-2-cs-32" view="row" title="The axioms behind Union" tests="trick-what-changes" depth="quick"}
:::
:::practice{id="nx-dbms-07-03-q04" view="row" title="The missing reason" depth="quick"}
:::
:::practice{id="nx-dbms-07-03-q05" view="row" title="Only two tools" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Reflexivity: a set gives its parts. Augmentation: the same on both sides. Transitivity: chain.
- Union, decomposition and pseudotransitivity are built from these three.
- True claims have a proof. False ones are broken by two rows.
- Left may grow, right may shrink. Never the other way without a reason.
- Larger right side: augmentation. Two arrows: transitivity. Dropped letter: reflexivity.
:::

Next: a faster way to all of this, the closure of a set of attributes.
