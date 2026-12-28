---
id: lossless-join
subject: dbms
chapter: normal-forms
title: Lossless decomposition
order: 5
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

You cut a table in two, and later you join the parts. All old rows come back. So do two rows that nobody ever wrote. Nothing is missing, and still something is lost: you no longer know which rows
are true. Which cuts are safe?

:::why{#why}
- **The problem:** Every repair of the last lessons cuts a table. A wrong cut cannot be undone, not even with a join.
- **The obvious way:** Cut, join, compare the rows. If they agree today, call it safe.
- **Where it hurts:** Today's rows may agree by luck. Tomorrow's rows may not.
- **The idea:** Let the dependencies decide. If the **shared** columns are a key of one part, each row finds only its own partner.
:::

:::terms{#terms}
- **Decomposition:** Parts that together have all columns of the table. They may share columns.
- **Lossless:** The join of the parts gives exactly the old rows, for **every** legal table.
- **Lossy:** For some legal table the join has more rows. More rows mean less knowledge.
- **Spurious row:** A row of the join that was not in the table.
- **Tableau:** A grid with one row for each part and one column for each attribute.
:::

## Two ways to cut

One table, two cuts. The first shares `roll`, the second shares `dept`.

:::machine{#fig-two-ways spec="dbms-08-two-ways" depth="quick"}
:::

- `roll` names one row in both parts. Each row finds one partner.
- `dept` stands twice in both parts. Two rows meet two rows: four rows, and two of them are false.
- The join never loses a row. It can only add some.

## What makes a partner unique?

You want a rule that works for all rows, also for tomorrow's.

1. **The parts share a column.** *Too weak:* `dept` was shared as well.
2. **The shared columns have no repeated value today.** *Too weak:* a new student changes that.
3. **The shared columns determine one whole part.** Then a row of the other part meets at most one row there. This is a promise for every day.

:::proof{#two-parts of="the test for two parts, in both directions" depth="deep"}
**Enough:** Let the shared columns $S$ give all of $R_2$. A row of the join comes from a row $t$ through $R_1$ and a row $u$ through $R_2$, and $t$ and $u$ agree in $S$. Then they agree in all of $R_2$. So the joined row
is $t$ itself.

**Needed:** Let $S^+$ cover neither part. Take two rows that agree exactly in $S^+$. This table is legal. The join pairs the first half of one row with the second half of the other. That new row is
not in the table.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Tear a page in two so that both halves keep the ticket number. If no other ticket has this number, the halves find each other among a thousand. If you keep only the city on both halves, every ticket to
Pune fits every other.
:::

:::world{#world}
- **Foreign keys:** An order keeps the customer's number, and that number is the key of the customer table. This is a lossless cut that you meet every day.
- **A wrong join:** Reports with too many rows and too high sums often join on a column that is a key on neither side.
- **Archives:** Data split by columns for two offices must keep the key in both halves.
:::

## Two parts

**Picture it:** put a finger on the columns that both parts have. Close them under the dependencies. If the bag swallows one whole part, each row of the other part finds exactly one partner there, and the cut is
safe.

:::machine{#fig-common spec="dbms-08-common" depth="quick"}
:::

:::note{#rule-two-parts title="Rule: two parts" depth="quick"}
$$(R_1 \cap R_2)^+ \supseteq R_1 \;\text{ or }\; (R_1 \cap R_2)^+ \supseteq R_2$$

The shared columns must be a superkey of **one** part. No shared column: every row meets every row, so lossy.
:::

::::example{#ex-two-parts level="medium" title="Safe or not?" depth="quick"}
$R(A, B, C, D, E)$ with $A \to B$, $B \to C$, $D \to E$ is cut into $ABC$ and $ADE$. Lossless?


:::step{why="Which columns do both have?"}
$A$
:::

:::step{why="Close it."}
$A^+ = ABC$
:::

:::step{why="$ABC$ is the whole first part."}
$A$ is its key.
:::

:::answer
**Lossless.** That $A$ does not give $D$ does not matter: one part is enough.
:::
::::

**Spot it:** “lossless join”, “lossy”, two parts with letters in brackets.

:::trick{#trick-intersect title="Intersect, close, compare" depth="quick"}
Three moves: common columns, their closure, look for a whole part inside.

- **Works when:** there are exactly **two** parts.
- **Fails when:** there are three or more. Then join two parts that pass the test, and go on, or use the chase.
- **Example:** $R_1 = LMNP$, $R_2 = MO$, $M \to O$: common $M$, $M^+ \supseteq MO$. Lossless.
:::

:::trick{#trick-only-more title="A join can only add rows" depth="quick"}
For any cut, $r \subseteq r_1 \bowtie r_2$. Lossy means a proper subset: the join has rows that $r$ does not have.

- **Works when:** you are asked how the joined table and the old one relate.
- **Fails when:** the cut is lossless. Then both are equal.
- **Example:** “lossy, so rows are missing after the join”: false.
:::

::::example{#ex-share view="row" level="easy" title="The shared column is a key" adds="one partner for each row" depth="quick"}
$R(A, B, C)$ with $A \to B$ is cut into $AB$ and $AC$. Lossless?


:::step{why="Common: $A$."}
$A^+ = AB$
:::

:::step{why="The first part is inside."}
key of $AB$
:::

:::answer
**Yes.**
:::

:::machine{#fig-x-share spec="dbms-08-ex-share" depth="quick"}
:::
::::

::::example{#ex-none view="row" level="medium" title="Nothing shared" adds="no common column: everybody meets everybody" depth="quick"}
A table with 2 rows is cut into $AB$ and $CD$, and both parts have 2 rows. How many rows has the join?


:::step{why="No common column, so the join is a product."}
$2 \cdot 2 = 4$
:::

:::answer
**4 rows**, 2 of them false.
:::

:::machine{#fig-x-none spec="dbms-08-ex-none" depth="quick"}
:::
::::

::::example{#ex-far-key view="row" level="gate" title="The key shows only in the closure" adds="close before you judge" depth="quick"}
$R(A, B, C, D, E)$ with $C \to D$, $D \to E$, $AB \to C$. Parts $ABC$ and $CDE$. No arrow says $C \to DE$. Lossless?


:::step{why="Common: $C$."}
$C^+ = CDE$, over $D$
:::

:::step{why="The second part is inside."}
key of $CDE$
:::

:::answer
**Yes.**
:::

:::machine{#fig-x-far-key spec="dbms-08-ex-far-key" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-30" view="row" title="How do r and s relate?" tests="trick-only-more" depth="quick"}
:::
:::pyq{id="cse-2002-b-64-a" view="row" title="Five letters, two parts" tests="trick-intersect" depth="quick"}
:::
:::pyq{id="cse-2001-a-23" view="row" title="Two islands" tests="trick-intersect" depth="quick"}
:::
:::practice{id="nx-dbms-08-05-q01" view="row" title="Which cuts are safe?" depth="quick"}
:::
:::practice{id="nx-dbms-08-05-q02" view="row" title="Count the false rows" depth="quick"}
:::

## Three parts and more: the chase

**Picture it:** three witnesses each saw a part of one row. What they know is $a$, the rest $b$ with their number. The dependencies ask: “You agree in $B$, so do you agree in $C$?” Does one of them know everything in the end?

:::machine{#fig-tableau spec="dbms-08-tableau" depth="quick"}
:::

Then let the dependencies work until nothing moves any more.

:::machine{#fig-chase spec="dbms-08-chase" depth="quick"}
:::

:::note{#rule-chase title="Rule: the chase" depth="quick"}
One row for each part: $a$ where it has the column, $b_i$ elsewhere. If rows agree on a left side, make them agree on the right side: $a$ wins, otherwise the smaller $b$.

One row of only $a$: **lossless**. Nothing moves and no such row: **lossy**.
:::

::::example{#ex-chase level="medium" title="Chase three parts" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $B \to C$, cut into $AB$, $BC$, $AD$. Lossless?


:::step{why="Write the rows."}
$a\,a\,b_1 b_1$, $\;b_2\,a\,a\,b_2$, $\;a\,b_3 b_3\,a$
:::

:::step{why="$A \to B$: rows 1 and 3 agree in $A$."}
Row 3: $a\,a\,b_3\,a$
:::

:::step{why="$B \to C$: all rows agree in $B$, and row 2 has an $a$ in $C$."}
Row 3: $a\,a\,a\,a$
:::

:::answer
**Lossless.** The part $AD$ holds the key.
:::
::::

**Spot it:** a decomposition into three or more parts, or two such decompositions to compare.

:::trick{#trick-no-key-part title="No part holds a key: lossy" depth="quick"}
For a decomposition to be lossless, some part must contain a candidate key of the whole table.

- **Works when:** no part contains any key. Then the answer is “lossy” without a chase.
- **Fails when:** a part does contain a key. That alone proves nothing: $AC$, $BC$ under $A \to B$, $A \to C$ share only $C$.
- **Example:** key $PQST$, parts $PQS$, $TX$, $QY$, $YZW$: none holds all four letters. Lossy.
:::

:::trick{#trick-merge title="Join two safe parts, then go on" depth="quick"}
Find two parts that pass the two-part test. Treat them as one part, and repeat until one is left.

- **Works when:** you reach a single part. That proves lossless.
- **Fails when:** you get stuck: $ABC$, $ACD$, $BD$ under $B \to C$, $CD \to B$ is lossless all the same. Then only the chase decides.
- **Example:** $PQST$ and $PTX$ share $PT$, and $P \to X$. Together $PQSTX$. Then $QY$ by $Q \to Y$, then $YZW$ by $Y \to ZW$.
:::

::::example{#ex-three view="row" level="easy" title="One row learns everything" adds="the row of the key part fills up" depth="quick"}
$R(A, B, C, D)$ with $A \to B$, $A \to C$, $C \to D$, parts $AB$, $AC$, $CD$. Chase it.


:::step{why="Rows 1 and 2 agree in $A$."}
Both get $a$ in $B$ and in $C$.
:::

:::step{why="All three agree in $C$."}
All get $a$ in $D$.
:::

:::answer
**Lossless**: row 1 is all $a$.
:::

:::machine{#fig-x-three spec="dbms-08-ex-three" depth="quick"}
:::
::::

::::example{#ex-chase-fails view="row" level="medium" title="The chase gets stuck" adds="connected parts are not enough" depth="quick"}
$R(A, B, C, D)$ with $B \to C$, $D \to A$, parts $AB$, $BC$, $CD$. Neighbours share a column. Lossless?


:::step{why="$B \to C$: rows 1 and 2 agree in $B$."}
Row 1: $a\,a\,a\,b_1$
:::

:::step{why="$D \to A$: all $D$ values differ."}
stuck
:::

:::answer
**Lossy.** The key is $BD$, and no part holds it.
:::

:::machine{#fig-x-chase-fails spec="dbms-08-ex-chase-fails" depth="quick"}
:::
::::

::::example{#ex-b-meets-b view="row" level="gate" title="Two unknowns become one" adds="equal b's can fire an arrow too" depth="quick"}
$R(A, B, C, D, E)$ with $A \to B$, $B \to C$, $CD \to E$, $E \to C$, parts $AD$, $AB$, $BDE$, $CE$. Why does $CD \to E$ fire although nobody in rows 1 to 3 knows $C$?


:::step{why="$B \to C$ makes three rows equal in $C$: all $b_1$."}
equal is enough
:::

:::step{why="Rows 1 and 3 agree in $C$ and $D$."}
Row 1 gets $a$ in $E$.
:::

:::step{why="$E \to C$ with row 4."}
$a$ in $C$
:::

:::answer
**Agreement counts, not knowledge.** Row 1 is all $a$: lossless.
:::

:::machine{#fig-x-b-meets-b spec="dbms-08-ex-b-meets-b" depth="quick"}
:::
::::

:::pyq{id="cse-2021-1-cs-33" view="row" title="Two decompositions of eight letters" tests="trick-merge" depth="quick"}
:::
:::pyq{id="cse-1999-a-32" view="row" title="A circle of four" tests="rule-two-parts" depth="quick"}
:::
:::practice{id="nx-dbms-08-05-q03" view="row" title="Four parts" depth="quick"}
:::
:::practice{id="nx-dbms-08-05-q04" view="row" title="The letter in the last cell" depth="quick"}
:::
:::practice{id="nx-dbms-08-05-q05" view="row" title="Which part must be added?" depth="quick"}
:::

## Try your own split

:::machine{#fig-split-lab spec="dbms-08-split-lab" depth="quick"}
:::

**Task:** for $A \to B$, $B \to C$ find a split that is lossless and still loses a rule. Then find one that loses nothing.

:::summary{#summary title="On one screen" depth="quick"}
- Lossless: the join gives exactly the old rows, for every legal table.
- A join never loses rows. Lossy means **more** rows.
- Two parts: the closure of the shared columns must cover one part.
- Three and more: the chase. Rows that agree on a left side must agree on the right side. All $a$ in one row: lossless.
- No part holds a candidate key: lossy at once.
:::

Next: the rules that a cut can leave homeless.
