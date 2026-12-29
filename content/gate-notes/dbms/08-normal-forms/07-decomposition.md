---
id: decomposition
subject: dbms
chapter: normal-forms
title: Decomposing into 3NF and BCNF
order: 7
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 32
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures, worked out from the definitions by _checks/dbms/ch08_lessons.py, ch08_tricks.py and ch08_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch08_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems."
updated: "2026-12-25"
---

So far someone gave you the split, and you judged it. Now the page is empty: a table with ten columns, a list of dependencies, and the question “which tables should I build?”. Can a method do it,
without luck and without a sharp eye?

:::why{#why}
- **The problem:** You need tables that are free of copies, can be joined back, and can still check every rule.
- **The obvious way:** Cut by feeling, test, and cut again somewhere else.
- **Where it hurts:** Ten columns can be cut in thousands of ways. And you never know whether a better one is left.
- **The idea:** Let the arrows build the tables. One method **grows** tables from the arrows. The other **cuts** where an arrow breaks the rule.
:::

:::terms{#terms}
- **Synthesis:** Build the tables from a minimal cover, one for each left side. The result is in 3NF.
- **BCNF decomposition:** Cut at a dependency that breaks BCNF, again and again.
- **Violating dependency:** It breaks BCNF: its left side is no superkey of the part.
- **Minimal cover:** The same rules without spare letters and spare arrows.
:::

## Let every arrow have a table

Five columns of the booking sheet, and three facts: a ticket, a passenger, a train.

:::machine{#fig-groups spec="dbms-08-groups" depth="quick"}
:::

- Every rule lies inside a table: no rule gets lost.
- The left side is the key of its table: no copies from this rule.
- If no table holds a key of $R$, one more is added. This keeps the join exact.

## Or cut where it breaks

The same five columns, from the other side.

:::machine{#fig-tree spec="dbms-08-tree" depth="quick"}
:::

1. **Cut anywhere.** *Fails:* the parts may not join back.
2. **Move only the right side out.** *Fails:* nothing is left that links the two parts.
3. **Move $X$ with all it gives, and leave $X$ behind.** The parts share $X$, a key of the new one. So **every** such cut is lossless.

:::proof{#cut-lossless of="the lossless cut" depth="deep"}
The parts are $R_1 = X^+$ and $R_2 = X \cup (R - X^+)$. They share exactly $X$, and $X$ gives all of $R_1$. By the test for two parts, the cut is lossless.

A lossless cut of a part leaves the whole split lossless. The method ends, since each cut makes smaller parts, and a part with two columns is always in BCNF.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Two ways to a good shelf. Buy one box for each kind of thing: this is synthesis. Or take one big box and divide it wherever two kinds lie mixed. The first way loses no kind. The second mixes nothing at all.
:::

:::world{#world}
- **Design tools:** Programs that suggest tables for a file use these two methods, with dependencies found in the data.
- **By hand:** Good designers think in things: passenger, train, booking. That is synthesis, for each thing is a left side.
- **Usual aim:** Try BCNF. If an important rule gets lost on the way, stay in 3NF for that table.
:::

## 3NF by synthesis

**Picture it:** write each arrow of the cover on a card. Cards with the same left side go on one pile. Every pile becomes a table. In the end you ask one question: does some table hold a
whole key?

:::machine{#fig-synthesis spec="dbms-08-synthesis" depth="quick"}
:::

:::note{#rule-synthesis title="Rule: four steps to 3NF" depth="quick"}
1. Find a **minimal cover**.
2. One table $XY_1Y_2\dots$ for each left side $X$.
3. Drop a table that lies inside another one.
4. No table holds a candidate key of $R$: add one that is a key.

The result is in 3NF, lossless **and** dependency preserving. Always.
:::

::::example{#ex-synthesis level="medium" title="Synthesis from start to end" depth="quick"}
$R(A, B, C, D, E)$ with $A \to B$, $AB \to C$, $D \to E$. Build 3NF tables.


:::step{why="In $AB \to C$ the $B$ is spare, for $A$ gives it."}
Cover: $A \to B$, $A \to C$, $D \to E$
:::

:::step{why="Group by left sides."}
$ABC$ and $DE$
:::

:::step{why="Key of $R$: $AD$. No table holds it."}
add $AD$
:::

:::answer
**$ABC$, $DE$, $AD$.**
:::
::::

**Spot it:** “decompose into 3NF”, “how many relations does the synthesis give?”

:::trick{#trick-count-left title="Count left sides, then ask for the key" depth="quick"}
Tables = different left sides of the minimal cover, minus those that lie inside another, plus 1 if no table holds a key.

- **Works when:** the list is a **minimal** cover.
- **Fails when:** it still has spare parts: $A \to B$, $B \to C$, $A \to C$ gives a table $ABC$ too many.
- **Example:** $A \to C$, $B \to D$: 2 left sides, key $AB$ in none. 3 tables.
:::

::::example{#ex-cover-first view="row" level="easy" title="Why the cover comes first" adds="a spare arrow would spoil a table" depth="quick"}
$R(A, B, C)$ with $A \to B$, $B \to C$, $A \to C$. Which tables?


:::step{why="$A \to C$ follows from the others."}
drop it
:::

:::step{why="Two left sides."}
$AB$ and $BC$
:::

:::step{why="The key $A$ is in $AB$."}
nothing to add
:::

:::answer
**$AB$, $BC$.**
:::

:::machine{#fig-x-cover-first spec="dbms-08-ex-cover-first" depth="quick"}
:::
::::

::::example{#ex-key-added view="row" level="medium" title="The key table" adds="without it the join has false rows" depth="quick"}
$R(A, B, C, D)$ with $A \to C$, $B \to D$. Which tables?


:::step{why="Two left sides."}
$AC$ and $BD$
:::

:::step{why="The key is $AB$, and no table holds it."}
add $AB$
:::

:::answer
**$AC$, $BD$, $AB$.**
:::

:::machine{#fig-x-key-added spec="dbms-08-ex-key-added" depth="quick"}
:::
::::

::::example{#ex-lies-inside view="row" level="gate" title="One table inside another" adds="a group can be swallowed" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$, $D \to A$. Which tables, and which form?


:::step{why="Groups: $ABCD$ and $DA$. $AD$ lies inside $ABCD$."}
drop it
:::

:::step{why="$D \to A$ starts from no key, but $A$ is prime."}
3NF, not BCNF
:::

:::answer
**One table, $ABCD$.** Synthesis may leave the table as it was.
:::

:::machine{#fig-x-lies-inside spec="dbms-08-ex-lies-inside" depth="quick"}
:::
::::

:::practice{id="nx-dbms-08-07-q01" view="row" title="Count the tables" depth="quick"}
:::
:::practice{id="nx-dbms-08-07-q02" view="row" title="Which table is added?" depth="quick"}
:::

## BCNF by splitting

**Picture it:** a tree grows downwards. At the top stands the whole table. An arrow breaks the rule, and the box splits: left goes $X$ with all it gives, right goes the rest with a copy of $X$. The
leaves are your tables.

:::machine{#fig-cuts spec="dbms-08-cuts" depth="quick"}
:::

:::note{#rule-split title="Rule: one cut" depth="quick"}
$$R \;\longrightarrow\; X^+ \quad\text{and}\quad X \cup (R - X^+)$$

Take any $X$ that breaks BCNF. Work out the arrows of both parts, and go on. The result is lossless and in BCNF. A rule may get lost, and another order of cuts can give other tables.
:::

::::example{#ex-splitting level="medium" title="Cut until it stops" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to CDE$, $C \to D$, $D \to E$. Decompose into BCNF, starting with $C$.


:::step{why="$C^+ = CDE$. $C$ is no superkey."}
$CDE$ and $ABC$
:::

:::step{why="In $CDE$: $D \to E$, and $D$ is no key."}
$DE$ and $CD$
:::

:::step{why="In $ABC$ only $AB \to C$."}
fine
:::

:::answer
**$DE$, $CD$, $ABC$.** All rules are kept here.
:::
::::

**Spot it:** “decompose into BCNF”, or “which relation has no lossless and preserving BCNF decomposition?”

:::trick{#trick-way-back title="An arrow back into the key costs a rule" depth="quick"}
Look for $K \to a$ together with an arrow from $a$ into $K$. Cutting at the second one tears $K$ apart.

- **Works when:** the arrow back starts from a non-key, and no other arrow replaces the lost one.
- **Fails when:** the arrow back starts from a key: $A \to B$, $B \to A$ is in BCNF already.
- **Example:** $AB \to C$, $C \to AD$: the cut $CAD$, $CB$ loses $AB \to C$.
:::

::::example{#ex-one-cut view="row" level="easy" title="One cut" adds="move the left side with its closure" depth="quick"}
$R(A, B, C, D)$ with $A \to BCD$, $C \to D$. Which tables?


:::step{why="$C^+ = CD$, no superkey."}
$CD$ and $ABC$
:::

:::step{why="Both are in BCNF."}
finished
:::

:::answer
**$CD$, $ABC$.**
:::
::::

::::example{#ex-two-cuts view="row" level="medium" title="Two cuts" adds="what is left over is a key table" depth="quick"}
$R(A, B, C, D, E)$ with $A \to B$, $C \to D$. Which tables?


:::step{why="Cut at $A$."}
$AB$ and $ACDE$
:::

:::step{why="Cut at $C$."}
$CD$ and $ACE$
:::

:::step{why="$ACE$ has no arrow at all."}
BCNF
:::

:::answer
**$AB$, $CD$, $ACE$**, and $ACE$ is the key of the old table.
:::

:::machine{#fig-x-two-cuts spec="dbms-08-ex-two-cuts" depth="quick"}
:::
::::

::::example{#ex-price view="row" level="gate" title="A cut with a price" adds="BCNF reached, one rule homeless" depth="quick"}
$R(A, B, C, D)$ with $ABC \to D$, $D \to A$. Decompose into BCNF. What is lost?


:::step{why="$D^+ = AD$, no superkey."}
$AD$ and $BCD$
:::

:::step{why="Start with $ABC$: $AD$ sees $A$, $BCD$ sees $BC$. Neither adds anything."}
$ABC \to D$ is lost.
:::

:::answer
**$AD$, $BCD$, at the price of $ABC \to D$.**
:::

:::machine{#fig-x-price spec="dbms-08-ex-price" depth="quick"}
:::
::::

:::pyq{id="cse-2001-a-48" view="row" title="Which one must pay?" tests="trick-way-back" depth="quick"}
:::
:::practice{id="nx-dbms-08-07-q03" view="row" title="After the first cut" depth="quick"}
:::
:::practice{id="nx-dbms-08-07-q04" view="row" title="Leaves of the tree" depth="quick"}
:::

## What is always possible?

**Picture it:** try every way to cut one small table, and put three ticks behind each: lossless, preserving, BCNF. If a single line had three ticks, you could hope that it always works. Look
for that line.

:::machine{#fig-tried spec="dbms-08-tried" depth="quick"}
:::

:::note{#rule-guarantees title="Rule: what you can always have" depth="quick"}
**3NF:** always lossless **and** preserving. **BCNF:** always lossless, but preserving only sometimes. **1NF, 2NF:** always, since 3NF contains them.

“Not always” does not mean “never”.
:::

::::example{#ex-guarantees level="medium" title="Judge three promises" depth="quick"}
Which are always possible? (a) lossless BCNF, (b) preserving 3NF, (c) lossless and preserving BCNF.


:::step{why="(a) Every cut at a violating arrow is lossless."}
always
:::

:::step{why="(b) Synthesis keeps all arrows."}
always
:::

:::step{why="(c) $AB \to C$, $C \to B$: no split does it."}
not always
:::

:::answer
**(a) and (b).**
:::
::::

**Spot it:** “it is always possible to …”, “which statement about normal forms is false?”

:::trick{#trick-one-table title="One small table answers all" depth="quick"}
Keep $AB \to C$, $C \to B$ in mind. It is in 3NF, not in BCNF, all attributes are prime, and no BCNF split keeps $AB \to C$.

- **Works when:** a statement promises something for **every** table and BCNF is involved.
- **Fails when:** the statement says “sometimes” or “may”. One bad table does not refute that.
- **Example:** “BCNF decompositions preserve dependencies”: false, by this table.
:::

::::example{#ex-possible view="row" level="easy" title="Here all three are possible" adds="“not always” leaves room for “often”" depth="quick"}
$R(A, B, C)$ with $A \to B$, $B \to C$. Is there a split with all three properties?


:::step{why="Cut at $B$."}
$BC$ and $AB$
:::

:::step{why="$B$ is shared, both arrows lie inside, two columns each."}
three ticks
:::

:::answer
**Yes: $AB$, $BC$.**
:::

:::machine{#fig-x-possible spec="dbms-08-ex-possible" depth="quick"}
:::
::::

::::example{#ex-2nf-always view="row" level="medium" title="2NF without a loss" adds="a stricter form brings the weaker ones" depth="quick"}
“Some tables have no dependency-preserving 2NF decomposition.” True?


:::step{why="Every table has a preserving 3NF decomposition."}
synthesis
:::

:::step{why="3NF tables are in 2NF."}
the same split does it
:::

:::answer
**False.**
:::
::::

::::example{#ex-both-orders view="row" level="gate" title="Two orders, two answers" adds="the BCNF method may end in different tables" depth="quick"}
$R(A, B, C)$ with $A \to B$, $C \to B$. Cut at $A$, or cut at $C$. Compare.


:::step{why="At $A$: $AB$, $AC$. $C \to B$ is lost."}
2 tables
:::

:::step{why="At $C$: $BC$, $AC$. $A \to B$ is lost."}
2 other tables
:::

:::step{why="But $AB$, $BC$, $AC$ keeps all."}
lossless, BCNF
:::

:::answer
**Different results, and synthesis finds the better one.**
:::

:::machine{#fig-x-both-orders spec="dbms-08-ex-both-orders" depth="quick"}
:::
::::

:::pyq{id="cse-2026-1-cs-21" view="row" title="Four promises" tests="rule-guarantees" depth="quick"}
:::
:::pyq{id="cse-2022-cs-4" view="row" title="The one true sentence" tests="trick-one-table" depth="quick"}
:::
:::pyq{id="cse-2005-cs-29" view="row" title="The one false sentence" tests="rule-guarantees" depth="quick"}
:::
:::pyq{id="cse-1998-a-34" view="row" title="Which form is enough?" tests="rule-guarantees" depth="quick"}
:::
:::pyq{id="cse-1994-a-3-6" view="row" title="Always both for BCNF?" tests="trick-one-table" depth="quick"}
:::
:::practice{id="nx-dbms-08-07-q05" view="row" title="Which promises hold?" depth="quick"}
:::
:::practice{id="nx-dbms-08-07-q06" view="row" title="All three at once?" depth="quick"}
:::

## Your own table, worked through

Type the dependencies of any question, with letters or with names. Closures, keys, normal form and both sets of tables are worked out, each with its reason.

:::machine{#fig-own-table spec="dbms-08-own-table" depth="quick"}
:::

**Task:** meet the three goals under the figure. For the last one, look at both sets of tables. Which rule did the second method lose?

## One table, all the way

You have every tool now. Here they work one after the other, from the sentences at the ticket desk to the tables of our railway database.

:::machine{#fig-journey spec="dbms-08-journey" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- 3NF by synthesis: minimal cover, one table for each left side, drop what lies inside, add a key if none is there.
- Synthesis: lossless and preserving, always.
- BCNF by splitting: $X^+$ on one side, $X$ with the rest on the other. Always lossless.
- BCNF can cost a rule: $AB \to C$, $C \to B$.
- Other cuts, other tables. Test parts with the arrows they inherit.
:::

Next: copies that no arrow explains.
