---
id: minimal-cover
subject: dbms
chapter: functional-dependencies
title: Equivalent sets and the minimal cover
order: 7
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch07_lessons.py, ch07_tricks.py and ch07_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch07_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-29"
---

Two clerks write down the rules of the same table. One has three arrows, the other has six. They argue about who is right. Both can be, and the shorter list is worth more than it looks:
the next chapter turns each arrow of it into a table.

:::why{#why}
- **The problem:** A designer collects 12 dependencies from five offices. The database has to watch each of them at every change.
- **The obvious way:** Watch all 12.
- **Where it hurts:** Some say what others say already. Each needless one costs a check for every new row, and would later cost a needless table.
- **The idea:** Strike everything that the rest still gives. What remains says the same with nothing to spare: a **minimal cover**.
:::

:::terms{#terms}
- **$F$ covers $G$:** Every arrow of $G$ follows from $F$.
- **Equivalent:** $F$ covers $G$, and $G$ covers $F$. Then they have the same keys and the same closures.
- **Extraneous:** An attribute that can be left out of a left side without changing what the list says.
- **Redundant dependency:** One that the others imply.
- **Minimal cover:** An equivalent list with single right sides, nothing extraneous and nothing redundant. GATE also says irreducible or canonical.
:::

## Two lists for one table

List $F$ says that the ticket number gives the fare. List $G$ leaves that out. Is something lost? Take each line of one list, and ask the **other** list for a closure.

:::machine{#fig-two-lists spec="dbms-07-two-lists" depth="quick"}
:::

- Every line of $F$ can be proved in $G$, and the other way round. So the lists are equivalent.
- `pnr → amount` in $F$ is no lie. It is only unnecessary, because the train and the class lead there.
- The number of lines says nothing: a longer list can say less than a short one.

## Strike what the others say

How do you get from a long list to a short one, and be sure that nothing is lost?

1. **Strike whole lines that follow from the others.** *Not enough:* in $A \to BC$ perhaps only the $C$ is superfluous, and you cannot strike half a line.
2. **So split the right sides first.** $A \to BC$ becomes $A \to B$ and $A \to C$. Now each line says one thing.
3. **Strike again.** *Still not enough:* in $AB \to D$ the $B$ may be superfluous. The line has to stay, but shorter.
4. **So shorten the left sides before you strike whole lines.** A shorter arrow says more, and may make other lines superfluous.

:::machine{#fig-shorter spec="dbms-07-shorter" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A list of instructions for a visitor. First write one instruction per line. Then strike the conditions nobody needs: “if it rains and it is Monday, take the bus”, when the bus is right on every rainy day. Last, strike lines that follow from others.
:::

:::world{#world}
- **Designing tables:** The 3NF algorithm of the next chapter makes one table for each left side of a minimal cover. A superfluous arrow would make a superfluous table.
- **Checking changes:** Fewer and shorter rules mean less work for each inserted row.
- **Joining two systems:** Two companies merge, and each has its own rules. Equivalence tells whether they agree.
:::

## Reduce it

**Picture it:** a lawyer cleans up a contract. She does not judge a sentence by how it sounds. She covers it with her hand and asks: does the **rest** still say it? If yes, the sentence can go.

With dependencies the question “does the
rest still say it” is one closure.

- **Pass 1, right sides:** one attribute each.
- **Pass 2, left sides:** leave out one attribute. Does the closure of what remains, with **all** arrows, still reach the right side?
- **Pass 3, whole lines:** cover one arrow. Does the closure of its left side, with the **other** arrows, still reach the right side?

:::machine{#fig-cover spec="dbms-07-cover" depth="quick"}
:::

:::note{#rule-cover title="Rule: two tests, both by closure" depth="quick"}
$$a \text{ is spare in } X \to B \iff B \in (X - \{a\})^+ \text{ under } F$$

$$X \to B \text{ is redundant} \iff B \in X^+ \text{ under } F - \{X \to B\}$$

For a spare attribute the arrow itself **may** be used. For a redundant arrow it may **not**: it is the one on trial.
:::

::::example{#ex-reduce level="medium" title="Three passes by hand" depth="quick"}
$F = \{A \to BC,\; CD \to E,\; AC \to E,\; B \to C\}$. Find a minimal cover.

:::step{why="Pass 1: split $A \to BC$."}
$A \to B$, $A \to C$, $CD \to E$, $AC \to E$, $B \to C$
:::

:::step{why="Pass 2: $C^+ = C$ and $D^+ = D$, so $CD$ stays. $A^+$ holds $C$ and then $E$."}
$AC \to E$ becomes $A \to E$
:::

:::step{why="Pass 3: without $A \to C$, $A$ gives $B$ and $B$ gives $C$."}
$A \to C$ goes. All other lines are needed.
:::

:::answer
$\{A \to B,\; A \to E,\; B \to C,\; CD \to E\}$.
:::
::::

**Spot it:** “irreducible”, “minimal”, “canonical cover”, “without redundancy”.

:::trick{#trick-only-source title="The only arrow to a letter stays" depth="quick"}
If a letter stands on exactly one right side, that arrow can never be redundant. Test only the letters that stand on several.

- **Works when:** you decide about whole arrows, after pass 1.
- **Fails when:** you decide about the left side: the only arrow to a letter can still carry a spare attribute.
- **Example:** $V \to W$, $V \to X$, $Y \to V$, $Y \to X$: only $X$ comes twice, so test only those two.
:::

:::trick{#trick-options title="Strike options before you compute" depth="quick"}
Among the options, drop each one with an arrow that is **not** implied by the list. Then drop each one with an obvious shortcut $A \to B$, $B \to C$, $A \to C$.

- **Works when:** the options are finished covers.
- **Fails when:** two options survive: covers are not unique, so compare what each implies.
- **Example:** $V \to W$, $VW \to X$: an option with $W \to X$ is out, since $W^+ = W$.
:::

::::example{#ex-shortcut view="row" level="easy" title="A chain and its shortcut" adds="a direct arrow can be redundant" depth="quick"}
$F = \{A \to B,\; B \to C,\; A \to C\}$. What is the minimal cover?

:::step{why="Cover $A \to C$. The others lead from $A$ to $B$ to $C$."}
It goes.
:::

:::step{why="Without $A \to B$ nothing gives $B$. Without $B \to C$, $B^+ = B$."}
Both stay.
:::

:::answer
$\{A \to B,\; B \to C\}$.
:::

:::machine{#fig-x-shortcut spec="dbms-07-ex-shortcut" depth="quick"}
:::
::::

::::example{#ex-spare-left view="row" level="medium" title="A letter too many on the left" adds="the arrow itself may help to shorten its left side" depth="quick"}
$F = \{P \to Q,\; PQ \to R,\; Q \to S\}$. Shorten the left side of $PQ \to R$.

:::step{why="Leave out $Q$. $P$ gives $Q$, so $PQ \to R$ itself fires."}
$P^+ = PQRS$ holds $R$: $Q$ is spare
:::

:::step{why="Leave out $P$ instead. $Q^+ = QS$."}
$P$ is needed.
:::

:::answer
$\{P \to Q,\; P \to R,\; Q \to S\}$.
:::

:::machine{#fig-x-spare-left spec="dbms-07-ex-spare-left" depth="quick"}
:::
::::

::::example{#ex-two-covers view="row" level="gate" title="One list, two minimal covers" adds="the order of the tests decides which cover you get" depth="quick"}
$F = \{A \to BC,\; B \to AC,\; C \to AB\}$. Is the minimal cover unique?

:::step{why="Test the lines in the order in which they are written."}
$A \to C$, $B \to C$, $C \to A$, $C \to B$: 4 arrows
:::

:::step{why="Test them in another order."}
$A \to C$, $C \to B$, $B \to A$: 3 arrows
:::

:::answer
**No.** Not even the number of arrows is fixed. Each result is minimal, because none of its own lines can go.
:::

:::machine{#fig-x-two-covers spec="dbms-07-ex-two-covers" depth="quick"}
:::
::::

:::pyq{id="cse-2017-1-cs-16" view="row" title="The irreducible equivalent" tests="trick-options" depth="quick"}
:::
:::practice{id="nx-dbms-07-07-q01" view="row" title="How many arrows remain?" depth="quick"}
:::
:::practice{id="nx-dbms-07-07-q02" view="row" title="The spare attribute" depth="quick"}
:::
:::practice{id="nx-dbms-07-07-q03" view="row" title="Which arrow can go?" depth="quick"}
:::

## Are two lists equal? Is this one minimal?

**Picture it:** two people describe the same way to the station. You do not compare word by word. You walk with the first description and see if it gets you everywhere the second one goes, and then the other way round. 

**Both** walks are needed:
one description may simply know more.

:::machine{#fig-equal spec="dbms-07-equal" depth="quick"}
:::

:::note{#rule-equal title="Rule: each list proves the other" depth="quick"}
$F$ and $G$ are equivalent when every $X \to Y$ of $G$ has $Y \subseteq X^+$ under $F$, **and** every one of $F$ has it under $G$.

A list is a minimal cover of $F$ when it is equivalent to $F$ **and** the three passes change nothing in it. These are two separate questions.
:::

::::example{#ex-equal level="medium" title="Both directions" depth="quick"}
$F = \{A \to C,\; AC \to D,\; E \to AD\}$ and $G = \{A \to CD,\; E \to A\}$. Are they equivalent?

:::step{why="The lines of $G$ under $F$. $A$ gives $C$, then $AC$ gives $D$."}
$A^+ = ACD$ and $E^+ = ACDE$: both lines follow
:::

:::step{why="The lines of $F$ under $G$."}
$A^+ = ACD$, $(AC)^+ = ACD$, $E^+ = ACDE$: all three follow
:::

:::answer
**Yes.**
:::
::::

**Spot it:** “is a minimal cover for”, “equivalent sets”, or two lists named $F$ and $G$.

:::trick{#trick-same-lines title="Skip the lines that stand in both" depth="quick"}
A line that both lists contain needs no test. Compute closures only for the lines that differ.

- **Works when:** the lists share some arrows.
- **Fails when:** you stop after one direction. $F$ may give all of $G$ and still say more.
- **Example:** $\{A \to B, B \to C\}$ and $\{A \to B, A \to C\}$: test $A \to C$ in the first and $B \to C$ in the second. The second test fails.
:::

::::example{#ex-round view="row" level="easy" title="The same ring, other arrows" adds="no common arrow and still equivalent" depth="quick"}
$F = \{A \to B,\; B \to C,\; C \to A\}$ and $G = \{A \to C,\; C \to B,\; B \to A\}$. Equivalent?

:::step{why="In each list every letter leads round to all three."}
All single closures are $ABC$ in both.
:::

:::answer
**Yes**, although no arrow stands in both.
:::

:::machine{#fig-x-round spec="dbms-07-ex-round" depth="quick"}
:::
::::

::::example{#ex-one-way view="row" level="medium" title="Neither covers the other" adds="equal keys are not enough" depth="quick"}
$F = \{AB \to C,\; A \to B\}$ and $G = \{AB \to C,\; B \to A\}$. Equivalent?

:::step{why="Under $G$ nothing gives $B$."}
$A \to B$ does not follow from $G$.
:::

:::step{why="Under $F$ nothing gives $A$."}
$B \to A$ does not follow from $F$.
:::

:::answer
**No.** Neither one covers the other. The key of $F$ is $A$, the key of $G$ is $B$.
:::

:::machine{#fig-x-one-way spec="dbms-07-ex-one-way" depth="quick"}
:::
::::

::::example{#ex-claimed-cover view="row" level="gate" title="A claimed minimal cover" adds="a list can be irreducible and still say too much" depth="quick"}
Is $G = \{A \to B,\; B \to C\}$ a minimal cover of $F = \{A \to BC\}$?

:::step{why="Can anything in $G$ go? Test both lines."}
No. $G$ is irreducible.
:::

:::step{why="Does $G$ give $F$? $A^+ = ABC$ under $G$."}
Yes
:::

:::step{why="Does $F$ give $G$? $B^+ = B$ under $F$."}
$B \to C$ does not follow.
:::

:::answer
**No.** $G$ says more than $F$. The cover is $\{A \to B,\; A \to C\}$.
:::
::::

:::practice{id="nx-dbms-07-07-q04" view="row" title="Which list is equivalent?" depth="quick"}
:::
:::practice{id="nx-dbms-07-07-q05" view="row" title="True about covers" depth="quick"}
:::

## Reduce your own list

:::machine{#fig-cover-lab spec="dbms-07-cover-lab" depth="quick"}
:::

**Task:** write a list of two dependencies in which one **letter** is spare, and one of three in which a whole **arrow** is spare.

:::summary{#summary title="On one screen" depth="quick"}
- Three passes in this order: split right sides, shorten left sides, strike whole arrows.
- Spare attribute: test with **all** arrows. Redundant arrow: test **without** it.
- The only arrow to a letter stays.
- A list can have several minimal covers, also of different size.
- Equivalent: each list proves every line of the other. Test both directions.
:::

That was the toolbox. The next chapter uses it: which tables are good, and how to repair the others.
