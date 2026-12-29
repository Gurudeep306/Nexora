---
id: dependencies
subject: dbms
chapter: functional-dependencies
title: Functional dependencies
order: 2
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

A clerk looks at a list of four passengers and says: “Every name here has one city. So the name tells us the city.” Next morning a second Ravi Kumar registers, from another
city. The clerk could not have seen it coming. Or could they?

:::why{#why}
- **The problem:** We want to store each fact once. For that we must know which column tells which other one, and it has to stay true for years.
- **The obvious way:** Look at the rows of today and see which columns go together.
- **Where it hurts:** In four rows almost everything goes together by luck. Among the eight passengers of our railway there are already two called Ravi Kumar, one in Jaipur and one in Delhi.
- **The idea:** Take the rule from the **meaning** of the data, write it as an arrow, and use rows only to catch a wrong arrow.
:::

:::terms{#terms}
- **Schema $R(A, B, C)$:** The table with its columns, without any rows.
- **Instance:** The rows that stand in the table at one moment.
- **Functional dependency $X \to Y$:** Whenever two rows agree in $X$, they agree in $Y$ too. Short: FD. $X$ and $Y$ are sets of columns.
- **Determinant:** The left side $X$ of a dependency.
- **Legal:** An instance that breaks none of the rules of its schema.
:::

## A promise about two rows

A dependency never speaks about one row. It speaks about **two**: if they are equal here, they are equal there. Lay two rows over each other and see what `pid → pname` asks for. The rows are tickets.

:::machine{#fig-overlay spec="dbms-07-overlay" depth="quick"}
:::

- It says nothing about rows with different `pid`.
- It has a direction. A passenger number has one name, and a name may belong to many passenger numbers.
- With several columns on the left, the rows must agree in **all** of them before anything is asked.

## Where does the arrow come from?

Build it up. Each source of rules fails until the last one.

1. **From the rows of today.** The names are all different, so `name → city` seems to hold. *Fails:* the next passenger breaks it.
2. **From more rows.** Take a thousand rows without a contradiction. *Fails:* it is still only what has happened so far.
3. **From the meaning.** “A passenger number is given to one person.” This is a decision of the railway. It holds for every row that will ever come.

:::machine{#fig-tomorrow spec="dbms-07-tomorrow" depth="quick"}
:::

So rows and rules have different powers: a rule comes from meaning, and rows can only say **no** to it.

:::intuition{#picture title="Keep this picture" depth="quick"}
A witness and a law. The law says what must hold for everybody. A single case can show that somebody broke it. No number of honest people proves that
the law exists.
:::

:::world{#world}
- **A tax number:** Gives one person, by law. The tax office may rely on it.
- **An e-mail address in an account table:** Gives one account, because the site refuses a second one with the same address.
- **A postal code:** In many countries it gives the city, in others one code covers several villages. Ask before you draw the arrow.
- **Data tools:** Programs that search tables for dependencies call them **candidates**. A person has to confirm them.
:::

## Do these rows satisfy it?

**Picture it:** you get a table without any story, only numbers, and a list of arrows. For each arrow you play the inspector. You search for one pair of rows that
agrees on the left and differs on the right.

- Found one: the arrow is false, for this table and for its schema.
- Found none: these rows **satisfy** the arrow. You may not say more than that.

:::machine{#fig-instance spec="dbms-07-instance" depth="quick"}
:::

:::note{#rule-satisfies title="Rule: how to test X → Y on rows" depth="quick"}
Put the rows with equal $X$ together. In each group, $Y$ must have a single value.

A group of one row can never fail, so you look only at values of $X$ that come twice.
:::

::::example{#ex-rows level="medium" title="Test three arrows" depth="quick"}
The rows of $R(A, B, C)$ are $(1, 5, 7)$, $(1, 5, 8)$, $(2, 5, 9)$ and $(3, 6, 7)$. Which of $A \to B$, $B \to A$ and $C \to B$ do they satisfy?

:::step{why="Only $A = 1$ comes twice, both times with $B = 5$."}
$A \to B$: satisfied
:::

:::step{why="$B = 5$ comes with $A = 1$ and with $A = 2$."}
$B \to A$: broken
:::

:::step{why="$C = 7$ comes with $B = 5$ and with $B = 6$."}
$C \to B$: broken
:::

:::answer
Only $A \to B$. That it holds **for the schema** is not shown.
:::
::::

**Spot it:** a small table of values and “which dependencies are satisfied”, or “we can conclude that”. The second wording is the trap.

:::trick{#trick-no-repeats title="All values different: it gives everything" depth="quick"}
Look for a column without repeated values. As a left side it can never fail, alone or together with others.

- **Works when:** no value of the column comes twice.
- **Fails when:** you turn it round. $Z \to Y$ breaks as soon as a value of $Z$ comes twice.
- **Example:** $Y$ holds 4, 5, 6, 2. So $Y \to Z$ and $YZ \to X$ are satisfied at a glance.
:::

:::trick{#trick-only-no title="Conclude only what is broken" depth="quick"}
When the question says “we can **conclude**”, strike every option that claims an arrow holds. Rows prove only that one does not.

- **Works when:** the options speak about the schema.
- **Fails when:** the question asks what the **instance satisfies**. Then an unbroken arrow counts.
- **Example:** no pair breaks $A \to B$. “Satisfied by the rows”: yes. “Holds for the schema”: unknown.
:::

::::example{#ex-no-twins view="row" level="easy" title="Every value once" adds="a left side without repeats cannot fail" depth="quick"}
The rows of $R(P, Q, R)$ are $(4, 1, 2)$, $(7, 1, 2)$, $(9, 3, 2)$. Are $P \to QR$ and $R \to P$ satisfied?

:::step{why="4, 7 and 9 are all different, so no two rows agree in $P$."}
$P \to QR$: satisfied
:::

:::step{why="All three rows have $R = 2$, with three values of $P$."}
$R \to P$: broken
:::

:::answer
**The first is, the second is not.**
:::

:::machine{#fig-x-no-twins spec="dbms-07-ex-no-twins" depth="quick"}
:::
::::

::::example{#ex-two-columns view="row" level="medium" title="Two columns on the left" adds="both together may give what neither gives alone" depth="quick"}
The rows of $R(A, B, C)$ are $(1, 1, 4)$, $(1, 2, 5)$, $(2, 1, 5)$, $(1, 1, 4)$. Test $AB \to C$, $A \to C$ and $B \to C$.

:::step{why="Only the first and the last row agree in both columns, and both have $C = 4$."}
$AB \to C$: satisfied
:::

:::step{why="Rows 1 and 2 agree in $A$. Rows 1 and 3 agree in $B$. $C$ differs each time."}
$A \to C$ and $B \to C$: broken
:::

:::answer
**Only $AB \to C$.**
:::

:::machine{#fig-x-two-columns spec="dbms-07-ex-two-columns" depth="quick"}
:::
::::

::::example{#ex-count-satisfied view="row" level="gate" title="How many single arrows?" adds="work through all left sides in one pass" depth="quick"}
The rows of $R(A, B, C)$ are $(1, 1, 3)$, $(2, 1, 3)$, $(3, 2, 3)$. How many arrows $X \to Y$ with one column on each side, $X \ne Y$, are satisfied?

:::step{why="$A$ has no repeats."}
$A \to B$, $A \to C$: 2
:::

:::step{why="$B = 1$ comes twice: with $A = 1, 2$, and always with $C = 3$."}
$B \to C$: 1
:::

:::step{why="$C = 3$ stands in all rows, with different $A$ and different $B$."}
None from $C$
:::

:::answer
**3**. A column with one value everywhere is given by every other column.
:::
::::

:::pyq{id="cse-2002-a-50" view="row" title="What can we conclude?" tests="trick-only-no" depth="quick"}
:::
:::pyq{id="cse-2000-a-2-24" view="row" title="Which are satisfied by the instance?" tests="trick-no-repeats" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q01" view="row" title="Satisfied or not?" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q02" view="row" title="The new row" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q03" view="row" title="What the rows allow you to say" depth="quick"}
:::

## Does it say anything, and how many are there?

**Picture it:** somebody promises: “Two people with the same name and the same age have the same age.” You nod, and you have learned nothing. 

Such arrows are true in every table of the world. Before you count or
collect dependencies, you want to throw them out.

- **Trivial:** $Y$ is a part of $X$. Always true.
- **Non-trivial:** something in $Y$ is not in $X$.
- **Completely non-trivial:** $X$ and $Y$ share nothing.

:::machine{#fig-trivial spec="dbms-07-trivial" depth="quick"}
:::

How many arrows are there at all? Let every attribute choose its place, and take away what is not allowed.

:::machine{#fig-howmany spec="dbms-07-howmany" depth="quick"}
:::

:::note{#rule-howmany title="Rule: dependencies whose sides are not empty and share nothing" depth="quick"}
$$3^n - 2^{n+1} + 1$$

$n$ is the number of attributes. Each has three places: in $X$, in $Y$, or in neither. From these $3^n$ ways we remove the ones with an empty side, $2^n$ each time, and
put back the one way that was removed twice.
:::

::::example{#ex-howmany level="medium" title="Three attributes, counted twice" depth="quick"}
How many dependencies $X \to Y$ over $R(A, B, C)$ have two non-empty sides that share nothing?

:::step{why="Three places for each of three attributes, minus the empty sides."}
$3^3 - 2^4 + 1 = 27 - 16 + 1 = 12$
:::

:::step{why="Check by the size of $X$. One attribute: $Y$ is one of 3 sets of the other two."}
$3 \cdot 3 = 9$
:::

:::step{why="Two attributes: only one is left for $Y$. Three: none."}
$3 \cdot 1 + 0 = 3$, and $9 + 3 = 12$
:::

:::answer
**12**.
:::
::::

**Spot it:** “trivial”, “non-trivial”, or a count: “the number of possible functional dependencies”, often with its own conditions on $X$ and $Y$.

:::trick{#trick-inside title="Look for the right side inside the left" depth="quick"}
Trivial needs no dependency list at all. Check only whether every letter on the right stands on the left as well.

- **Works when:** the question says trivial.
- **Fails when:** one letter is new. $AB \to BC$ is **not** trivial, although $B$ repeats.
- **Example:** of $AB \to C$, $AB \to A$ and $A \to AB$ only $AB \to A$ is trivial.
:::

:::trick{#trick-places title="Count places, not pairs" depth="quick"}
Give each attribute its allowed places and multiply. Then subtract the empty sides.

- **Works when:** the conditions speak about each attribute alone, such as “not in both”.
- **Fails when:** both sides may overlap freely. Then an attribute has four places: $4^n$ before the empty sides go.
- **Example:** two attributes, sides apart: $9 - 8 + 1 = 2$, namely $A \to B$ and $B \to A$.
:::

::::example{#ex-two-letters view="row" level="easy" title="Two letters" adds="a letter on both sides does not make it trivial" depth="quick"}
Which of $AB \to A$ and $A \to AB$ are trivial?

:::step{why="$A$ stands on the left already."}
$AB \to A$: trivial
:::

:::step{why="Strike $A$. The letter $B$ is left, and it is new."}
$A \to AB$ says $A \to B$: not trivial
:::

:::answer
**Only $AB \to A$.**
:::

:::machine{#fig-x-two-letters spec="dbms-07-ex-two-letters" depth="quick"}
:::
::::

::::example{#ex-overlap-allowed view="row" level="medium" title="The sides may overlap" adds="without the third condition there are four places" depth="quick"}
How many $X \to Y$ with non-empty sides are there over 3 attributes, when $X$ and $Y$ may share attributes?

:::step{why="$X$ is any non-empty set, and so is $Y$, independently."}
$(2^3 - 1)(2^3 - 1)$
:::

:::answer
**49**.
:::
::::

::::example{#ex-trivial-count view="row" level="gate" title="How many are trivial?" adds="the same three places with another meaning" depth="quick"}
How many of these 49 dependencies are trivial?

:::step{why="$Y$ lies inside $X$. So an attribute is in both, only in $X$, or in neither."}
$3^3 = 27$ ways
:::

:::step{why="$Y$ is empty in all ways that use only the last two places."}
$2^3 = 8$ of them, the empty $X$ included
:::

:::answer
$27 - 8 =$ **19**. The other 30 say something.
:::

:::machine{#fig-x-trivial-count spec="dbms-07-ex-trivial-count" depth="quick"}
:::
::::

:::pyq{id="cse-2024-2-cs-46" view="row" title="Useful dependencies of four attributes" tests="rule-howmany" depth="quick"}
:::
:::pyq{id="cse-2015-3-cs-20" view="row" title="Which one is trivial?" tests="trick-inside" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q04" view="row" title="Trivial ones" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q05" view="row" title="One attribute on the right" depth="quick"}
:::
:::practice{id="nx-dbms-07-02-q06" view="row" title="Five attributes" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $X \to Y$: two rows that agree in $X$ agree in $Y$.
- It comes from the meaning of the data. Rows can refute it, never prove it.
- Test on rows: each value of $X$ that repeats must have one $Y$.
- A left side without repeats never fails.
- Trivial: $Y \subseteq X$. Sides apart and not empty: $3^n - 2^{n+1} + 1$.
:::

Next: from a few dependencies to all that follow from them, with three rules.
