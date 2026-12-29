---
id: multivalued
subject: dbms
chapter: normal-forms
title: Multivalued dependencies, 4NF and 5NF
order: 8
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 30
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

Train 29205 stops in Jaipur and Ajmer, and at each stop you can order every meal. The table `offers(train, stop, meal)` is in BCNF: no column gives another one. Now tea comes onto the menu, and you must add
two rows, one for each stop. BCNF promised that nothing is copied. Did it lie?

:::why{#why}
- **The problem:** Stops and meals of a train have nothing to do with each other. One table must still write every pair.
- **The obvious way:** Write each meal only once, beside any stop.
- **Where it hurts:** Then the table claims that there is Thali only in Jaipur and Biryani only in Ajmer. Nobody said that.
- **The idea:** Name this kind of rule: “these rows may swap their halves”. Then give each list its own table.
:::

:::terms{#terms}
- **Multivalued dependency (MVD):** $X \twoheadrightarrow Y$: for each $X$, the set of $Y$ values does not depend on the other columns.
- **Trivial:** $Y$ lies in $X$, or $X$ and $Y$ together are the whole table. Such an MVD always holds.
- **4NF:** For each non-trivial $X \twoheadrightarrow Y$, the left side is a superkey.
- **5NF:** No split into several parts is lossless, unless the candidate keys explain it.
:::

## Swap the halves

Take two rows of one train. Let them exchange their stops. Do the new rows stand in the table?

:::machine{#fig-swap spec="dbms-08-swap" depth="quick"}
:::

- All swapped rows are there: $\text{train} \twoheadrightarrow \text{stop}$ holds.
- One is missing: the rule is broken, and the pair means something.
- If it holds for the stop, it holds for the meal too. The rest swaps along.

## Why does a functional dependency not see it?

1. **Look for an arrow.** `train → stop` *fails:* 29205 has two stops.
2. **Call it a key problem.** *Fails:* the key is the whole row, and nothing is wrong with it.
3. **Count.** With 3 stops and 4 meals the table has 12 rows for 7 facts. The rows multiply, the facts only add.

:::machine{#fig-product spec="dbms-08-product" depth="quick"}
:::

:::proof{#split-mvd of="the link between an MVD and a lossless cut" depth="deep"}
Cut $R(X, Y, Z)$ into $XY$ and $XZ$. The join pairs each $Y$ value of an $X$ with each $Z$ value of the same $X$.

If $X \twoheadrightarrow Y$ holds, all these pairs are rows already, so the join adds nothing. If the join adds nothing, all pairs are in the table, and this is the MVD. So $X \twoheadrightarrow Y$ and “the cut $XY$, $XZ$ is
lossless” say the same.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A menu says: each soup with each bread. Three soups and four breads need seven lines, not twelve. Whoever prints twelve lines must reprint four of them for a new soup. Two lists that do not
care about each other belong on two cards.
:::

:::world{#world}
- **Profiles:** Skills and languages of an employee, colours and sizes of a shirt: two lists, two tables.
- **Exports:** A flat file with twelve rows for one course is often a join of two lists. Sums over it are too high.
- **Join bugs:** A query that joins two “many” sides through one parent multiplies rows. That is this lesson, met in SQL.
:::

## Which implications hold?

**Picture it:** an implication is a promise about all tables. Take a small table with four rows where $A$ has two values of $B$ and two of $C$, all pairs written down. Hold each claim against it. Most
false claims fall at once.

:::machine{#fig-claims spec="dbms-08-claims" depth="quick"}
:::

:::note{#rule-fd-is-mvd title="Rule: an FD is an MVD" depth="quick"}
$$X \to Y \;\Rightarrow\; X \twoheadrightarrow Y$$

**Not** the other way round. **Complement:** $X \twoheadrightarrow Y$ gives $X \twoheadrightarrow R - X - Y$. An MVD speaks about the whole table, so a new column can break it.
:::

::::example{#ex-implication level="medium" title="Two claims" depth="quick"}
In $R(A, B, C)$: (a) $A \to B$ gives $A \twoheadrightarrow C$. (b) $A \twoheadrightarrow B$ gives $A \to B$ or $A \to C$. Which hold?


:::step{why="(a) $A \to B$ gives $A \twoheadrightarrow B$, and the complement is $C$."}
holds
:::

:::step{why="(b) Two stops, two meals, all four pairs."}
$A \twoheadrightarrow B$ holds, neither arrow does.
:::

:::answer
**Only (a).**
:::
::::

**Spot it:** a double arrow $\twoheadrightarrow$, or a list of implications to count.

:::trick{#trick-down-not-up title="One arrow gives two heads, never back" depth="quick"}
From $\to$ you may go to $\twoheadrightarrow$. A claim that ends in $\to$ and has only $\twoheadrightarrow$ to start from is false.

- **Works when:** the MVD is the only source for the arrow on the right.
- **Fails when:** the arrow comes from another given FD: $A \to B$ and $A \twoheadrightarrow C$ still give $A \to B$.
- **Example:** “$A \twoheadrightarrow BC$, so $A \to B$”: from two heads to one. False.
:::

::::example{#ex-fd-mvd view="row" level="easy" title="Nothing to swap" adds="under an FD both rows have the same value" depth="quick"}
Why does $A \to B$ make $A \twoheadrightarrow B$ true on every table?


:::step{why="Two rows with the same $A$ have the same $B$."}
The swap changes nothing.
:::

:::step{why="The swapped rows are the old rows."}
They are there.
:::

:::answer
**Each swap gives rows that exist.**
:::

:::machine{#fig-x-fd-mvd spec="dbms-08-ex-fd-mvd" depth="quick"}
:::
::::

::::example{#ex-missing view="row" level="medium" title="The missing row" adds="each pair must be there" depth="quick"}
$r(A, B, C)$ has the rows $(1, 2, 7)$, $(1, 3, 8)$, $(1, 2, 8)$. Which row must be added so that $A \twoheadrightarrow B$ holds?


:::step{why="For $A = 1$: $B$ is 2 or 3, $C$ is 7 or 8."}
4 pairs
:::

:::step{why="Three are there."}
$(1, 3, 7)$ is missing
:::

:::answer
**$(1, 3, 7)$.**
:::

:::machine{#fig-x-missing spec="dbms-08-ex-missing" depth="quick"}
:::
::::

::::example{#ex-new-column view="row" level="gate" title="A new column" adds="an MVD can break when a column is added" depth="quick"}
$\text{train} \twoheadrightarrow \text{stop}$ holds in `offers(train, stop, meal)`. A column `arrives` is added, and each stop has its time. Does it still hold?


:::step{why="Now the stop must swap with `meal` **and** `arrives`."}
Ajmer with the time of Jaipur
:::

:::step{why="That row is false."}
broken
:::

:::answer
**No.** But $\text{train} \twoheadrightarrow \text{stop, arrives}$ holds.
:::
::::

:::pyq{id="it-2007-cs-67" view="row" title="Count the valid implications" tests="trick-down-not-up" depth="quick"}
:::
:::practice{id="nx-dbms-08-08-q01" view="row" title="Which claims are valid?" depth="quick"}
:::
:::practice{id="nx-dbms-08-08-q02" view="row" title="How many rows must be added?" depth="quick"}
:::

## Is it in 4NF? In 5NF?

**Picture it:** two lists for one train. In one table they form a rectangle, stops down and meals across. In two tables they are two short edges. 4NF keeps the edges. 5NF does the same for three lists that hang together in a ring.

:::machine{#fig-fifth spec="dbms-08-fifth" depth="quick"}
:::

:::note{#rule-fourth title="Rule: 4NF" depth="quick"}
$$X \twoheadrightarrow Y \text{ non-trivial} \;\Rightarrow\; X \text{ is a superkey}$$

Repair: cut into $XY$ and $X \cup (R - Y)$. This is lossless. 4NF lies inside BCNF, and 5NF inside 4NF.
:::

::::example{#ex-fourth level="medium" title="From BCNF to 4NF" depth="quick"}
One train has 4 stops and 5 meals, another 2 and 3, all independent. Rows in one table, rows in two?


:::step{why="One table: each stop with each meal."}
$4 \cdot 5 + 2 \cdot 3 = 26$
:::

:::step{why="Two tables: the lists only."}
$(4 + 2) + (5 + 3) = 14$
:::

:::step{why="`train` is no superkey, and $\text{train} \twoheadrightarrow \text{stop}$."}
not in 4NF
:::

:::answer
**26 rows against 14**, and the two tables are in 4NF.
:::
::::

**Spot it:** “independent”, “two multivalued facts”, all three columns form the key.

:::trick{#trick-times-plus title="Multiply in one table, add in two" depth="quick"}
For each $X$: $m \cdot n$ rows in one table, $m + n$ rows in two.

- **Works when:** both lists are independent and each is non-empty.
- **Fails when:** the pairs mean something, such as “this meal only at this stop”. Then the pairs are the facts, and nothing may be cut.
- **Example:** 3 skills and 3 languages: 9 rows, or 6.
:::

::::example{#ex-count view="row" level="easy" title="Three and three" adds="count rows for two lists" depth="quick"}
An employee has 3 skills and 3 languages. How many rows in one table, how many in two?


:::step{why="One table."}
$3 \cdot 3 = 9$
:::

:::step{why="Two tables."}
$3 + 3 = 6$
:::

:::answer
**9 and 6.** One more skill costs 3 rows, or 1.
:::

:::machine{#fig-x-count spec="dbms-08-ex-count" depth="quick"}
:::
::::

::::example{#ex-5nf view="row" level="medium" title="A ring of three" adds="three parts may still lie" depth="quick"}
`supply(shop, part, job)` has the rows $(S1, P1, J2)$, $(S1, P2, J1)$, $(S2, P1, J1)$. Cut into the three pairs and join all. Lossless?


:::step{why="S1 sells P1, P1 goes to J1, J1 buys from S1: each pair is there."}
$(S1, P1, J1)$ appears
:::

:::step{why="It was not in the table."}
spurious
:::

:::answer
**No.** This table must stay whole.
:::

:::machine{#fig-x-5nf spec="dbms-08-ex-5nf" depth="quick"}
:::
::::

::::example{#ex-pair-means view="row" level="gate" title="Is it independent?" adds="the meaning decides, not the shape" depth="quick"}
`exam(student, course, grade)` and `plays(student, sport, instrument)`. Which of the two breaks 4NF?


:::step{why="A grade belongs to a student **in a course**."}
`student, course → grade`, a key
:::

:::step{why="Sports and instruments do not know each other."}
$\text{student} \twoheadrightarrow \text{sport}$, no superkey
:::

:::answer
**Only `plays`.**
:::
::::

:::practice{id="nx-dbms-08-08-q03" view="row" title="Rows saved by 4NF" depth="quick"}
:::
:::practice{id="nx-dbms-08-08-q04" view="row" title="Which table is in 4NF?" depth="quick"}
:::
:::practice{id="nx-dbms-08-08-q05" view="row" title="The tables after the repair" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $X \twoheadrightarrow Y$: rows with the same $X$ may swap their $Y$ halves, and the swapped rows are there.
- It says the same as: the cut $XY$ and $X$ with the rest is lossless.
- Every FD is an MVD. Never the other way round.
- 4NF: a non-trivial MVD starts from a superkey. Two independent lists, two tables.
- One table multiplies, two tables add.
- 5NF: also no lossless cut into three or more parts is left, except those from keys.
:::

Next: how all these rows lie on a disk.
