---
id: bcnf
subject: dbms
chapter: normal-forms
title: Boyce-Codd normal form
order: 3
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

3NF let one arrow pass because it ends in a prime attribute. The database does not care why it was allowed. “tickets” stands beside Sunil in every row, and if Sunil is trained for another duty, all of
them must change. Can we close the second gate too?

:::why{#why}
- **The problem:** `member → duty` in the staff plan `crew(train_no, duty, member)`. It is in 3NF, and it still makes copies.
- **The obvious way:** Say that 3NF is good enough and live with the copies.
- **Where it hurts:** Copies of a prime attribute drift apart just like any others.
- **The idea:** Close the second gate for good. Every arrow must start from a superkey. Then ask what this costs.
:::

:::terms{#terms}
- **BCNF:** For each non-trivial $X \to Y$, the left side $X$ is a superkey. No exception. Named after Boyce and Codd.
- **Non-trivial:** The right side is not already inside the left side.
- **Determinant:** The left side of a non-trivial dependency. BCNF says: every determinant is a superkey.
- **Overlapping keys:** Two candidate keys that share an attribute, such as $AB$ and $AC$.
:::

## One gate for everybody

The same table meets both tests. Change between them.

:::machine{#fig-one-gate spec="dbms-08-one-gate" depth="quick"}
:::

- Under 3NF, `member → duty` passes, since `duty` is in the key `train_no, duty`.
- Under BCNF nobody asks about the right side any more.
- BCNF is the stricter test: what passes BCNF passes 3NF.

## What does the cut cost?

You move `member, duty` into its own table. The copies are gone. Is anything else gone?

1. **Check the copies.** Each member has one row. Good.
2. **Check that the tables join back.** They share `member`, a key of the new table. Good.
3. **Check the old rules.** “One member for each duty on a train” spoke of three columns. *No table holds all three any more.* This rule now needs a join.

:::machine{#fig-cut-seat spec="dbms-08-cut-seat" depth="quick"}
:::

BCNF removes every copy that a dependency can make. In some tables you pay for it with a rule that is hard to check. The lesson on decomposition shows when.

:::proof{#two-attributes of="BCNF for every table with two attributes" depth="deep"}
Take $R(A, B)$. Only two non-trivial dependencies are possible: $A \to B$ and $B \to A$.

- If $A \to B$ holds, then $A^+ = AB$, so $A$ is a superkey.
- If $B \to A$ holds, then $B$ is a superkey in the same way.

Whatever holds, its left side is a superkey. With no dependency there is nothing to test. So no table of two attributes can break BCNF.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A club with one rule at the door: members only. 3NF had a second door for guests with a well-known friend. BCNF has locked it. Inside, everybody is a member, and now and then an old
friend is missing.
:::

:::world{#world}
- **Timetables:** `teacher → subject` beside `student, subject → teacher` is the classic case. Many schools keep the 3NF table and accept the copies.
- **Code review:** “Is there a column here that decides another one and is not unique?” That question is BCNF in everyday words.
- **Constraints:** In BCNF every dependency is a key. A database can check all of them with `PRIMARY KEY` and `UNIQUE`.
:::

## BCNF or only 3NF?

**Picture it:** you hold the list of arrows and the list of keys side by side. For each left side you ask one thing: is a key inside? The right sides you may cover with your hand.

If all say yes, stop: BCNF. If one says no, uncover its right side and ask the 3NF question.

:::machine{#fig-strict spec="dbms-08-strict" depth="quick"}
:::

:::note{#rule-bcnf title="Rule: BCNF" depth="quick"}
$$X \to Y \text{ non-trivial} \;\Rightarrow\; X^+ = R$$

For a table with its **own** list, testing the given arrows is enough. For a **part** of a table it is not: first work out which arrows the part inherits.
:::

::::example{#ex-bcnf-or-3nf level="medium" title="Which of the two?" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $C \to A$. BCNF, or only 3NF?


:::step{why="$B$ is given by nothing. $A$ completes it, and $C$ gives $A$."}
Keys: $AB$ and $BC$
:::

:::step{why="$AB \to CD$ starts from a key. $C^+ = AC$."}
$C$ is no superkey: BCNF fails
:::

:::step{why="The right side $A$ is in the key $AB$."}
3NF allows it.
:::

:::answer
**In 3NF, not in BCNF.**
:::
::::

**Spot it:** “in 3NF but not in BCNF”, or several small tables with their primary keys and dependencies.

:::trick{#trick-left-only title="BCNF: read only the left sides" depth="quick"}
Run down the list and ask of each left side whether it contains a key. Do not look at the right sides.

- **Works when:** the arrows are non-trivial and belong to this table.
- **Fails when:** the question is about 3NF. There a prime right side can still save the arrow.
- **Example:** keys $A$ and $BC$, arrows $A \to BCD$ and $BC \to AD$: both left sides are keys. BCNF.
:::

:::trick{#trick-two-columns title="Two attributes: always BCNF" depth="quick"}
A table with only two attributes needs no test. This settles many parts of a decomposition at once.

- **Works when:** it has exactly two attributes.
- **Fails when:** it has three: $R(A, B, C)$ with $A \to B$ and $B \to C$ fails.
- **Example:** $R(A, B, C, D)$ cut into $AB$, $BC$, $CD$: all in BCNF, whatever the dependencies are.
:::

::::example{#ex-equal view="row" level="easy" title="Roll and name" adds="two names for one thing break BCNF" depth="quick"}
`grade(roll, name, course, grade)`: names are unique here, so `roll → name`, `name → roll`, and `roll, course → grade`. BCNF?


:::step{why="Keys: `roll, course` and `name, course`."}
`roll` alone is no superkey.
:::

:::step{why="But `name` and `roll` are prime."}
3NF holds.
:::

:::answer
**No, only 3NF.**
:::

:::machine{#fig-x-equal spec="dbms-08-ex-equal" depth="quick"}
:::
::::

::::example{#ex-two-ok view="row" level="medium" title="Two keys and no trouble" adds="several keys do not break BCNF by themselves" depth="quick"}
$R(A, B, C, D)$ with $A \to BCD$ and $BC \to AD$. BCNF?


:::step{why="$A^+ = ABCD$ and $(BC)^+ = ABCD$."}
Both left sides are keys.
:::

:::answer
**Yes.** Two candidate keys alone are no harm.
:::

:::machine{#fig-x-two-ok spec="dbms-08-ex-two-ok" depth="quick"}
:::
::::

::::example{#ex-inherited view="row" level="gate" title="A part has arrows of its own" adds="test the part with what it inherits" depth="quick"}
$R(A, B, C, D, E)$ with $A \to B$ and $BC \to D$ is cut. One part is $ACDE$. No given arrow lies inside it. Is it in BCNF?


:::step{why="$A$ gives $B$, and $BC$ gives $D$."}
$AC \to D$ holds in the part.
:::

:::step{why="Nothing gives $A$, $C$ or $E$."}
Key of the part: $ACE$
:::

:::step{why="$AC$ is no superkey of the part."}
broken
:::

:::answer
**No.** “No arrow inside, so BCNF” is the trap.
:::
::::

:::pyq{id="cse-2018-cs-42" view="row" title="Four registration tables" tests="rule-bcnf" depth="quick"}
:::
:::pyq{id="cse-2009-cs-56" view="row" title="Suppliers, parts, catalog" tests="trick-left-only" depth="quick"}
:::
:::pyq{id="cse-2002-a-49" view="row" title="Which test tells them apart?" tests="trick-left-only" depth="quick"}
:::
:::practice{id="nx-dbms-08-03-q01" view="row" title="The only one in BCNF" depth="quick"}
:::
:::practice{id="nx-dbms-08-03-q02" view="row" title="3NF, but which arrow?" depth="quick"}
:::
:::practice{id="nx-dbms-08-03-q03" view="row" title="Left sides that fail" depth="quick"}
:::

## How much redundancy is left?

**Picture it:** search a table in BCNF for a cell that others prove. For that, two rows must agree in a left side. But each left side is a key, and a key stands in one row only. You search in vain.

:::machine{#fig-nothing-left spec="dbms-08-nothing-left" depth="quick"}
:::

:::note{#rule-zero title="Rule: no copies from functional dependencies" depth="quick"}
In BCNF **no functional dependency** can make a redundant cell. Equal values may still occur, but no other row **proves** them. Copies from two independent lists are not touched by BCNF.
:::

::::example{#ex-zero level="medium" title="Two rows with one price" depth="quick"}
`book(isbn, title, price)` is in BCNF. Two books cost 300. Is one of the two values redundant?


:::step{why="Cover one 300. Which arrow gives a price?"}
Only `isbn → price`
:::

:::step{why="The other row has another `isbn`."}
It tells nothing about the covered cell.
:::

:::answer
**No.** Equal is not the same as redundant.
:::
::::

**Spot it:** “redundancy in BCNF”, “arising out of functional dependencies”.

:::trick{#trick-fd-or-list title="Whose copies are meant?" depth="quick"}
Copies **from functional dependencies**: zero in BCNF. Copies of any kind: BCNF promises nothing.

- **Works when:** the question names the source of the redundancy.
- **Fails when:** it says only “redundancy”. A table with two independent lists is in BCNF and still full of copies.
- **Example:** `offers(train, stop, meal)` with all pairs written down: no dependency, BCNF, many copies.
:::

::::example{#ex-two-cols view="row" level="easy" title="Two columns" adds="small tables need no test" depth="quick"}
$R(A, B)$ has the dependency $B \to A$. A student fears that $B$ is “not the primary key”. BCNF?


:::step{why="$B^+ = AB$."}
$B$ is a candidate key.
:::

:::answer
**Yes.** Whatever holds between two attributes, its left side is a key.
:::
::::

::::example{#ex-bcnf-zero view="row" level="medium" title="The same title twice" adds="equal values without a rule between them" depth="quick"}
In a BCNF table with the key `isbn`, “Optics” stands in two rows with prices 300 and 450. How many cells are redundant?


:::step{why="A redundant cell needs two rows that agree in a left side."}
The only left side is `isbn`.
:::

:::step{why="Every `isbn` stands once."}
none
:::

:::answer
**0.**
:::

:::machine{#fig-x-bcnf-zero spec="dbms-08-ex-bcnf-zero" depth="quick"}
:::
::::

::::example{#ex-lists view="row" level="gate" title="In BCNF, and full of copies" adds="BCNF is blind to independent lists" depth="quick"}
Train 29205 has 2 stops and 2 meals, every meal is sold at every stop, and each pair is one row of `offers(train, stop, meal)`. Which form, and how many rows disappear if you keep two lists?


:::step{why="No attribute gives another, so all three form the key."}
BCNF
:::

:::step{why="One table: $2 \cdot 2 = 4$ rows. Two lists: $2 + 2 = 4$ rows."}
With 3 stops: 6 against 5
:::

:::answer
**BCNF, and nothing is saved yet.** The copies grow with the lists. The lesson on multivalued dependencies takes them out.
:::

:::machine{#fig-x-lists spec="dbms-08-ex-lists" depth="quick"}
:::
::::

:::pyq{id="cse-2002-a-19" view="row" title="What remains in BCNF?" tests="rule-zero" depth="quick"}
:::
:::practice{id="nx-dbms-08-03-q04" view="row" title="True in every BCNF table" depth="quick"}
:::
:::practice{id="nx-dbms-08-03-q05" view="row" title="Search for a copy" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- BCNF: the left side of every non-trivial dependency is a superkey. The right side does not matter.
- BCNF contains 3NF. The gap: a non-key gives a prime attribute.
- Two attributes: always BCNF. Several keys are no harm.
- Test a **part** with the arrows it inherits, not only with the visible ones.
- In BCNF no functional dependency makes a copy. Independent lists still can.
:::

Next: all forms in one pass.
