---
id: fewest-tables
subject: dbms
chapter: er-model
title: "The fewest tables"
order: 6
prerequisites: []
pyq_topics: [db/er]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch02_tricks.py."
  - "The rules for merging tables checked against Silberschatz, Korth and Sudarshan, Database System Concepts (combination of schemas), and Elmasri and Navathe, Fundamentals of Database Systems (mapping of 1:1, 1:N and M:N relationships)."
updated: "2026-12-26"
---

“The minimum number of tables is ___.” Three students look at the same diagram. One says 5, because there are five symbols. One says 2, because there are two boxes. One counts twelve seconds, writes 3, and is right.

:::why{#why}
- **The problem:** A diagram has more than one correct set of tables. The question asks for the smallest.
- **The obvious way:** Give each symbol a table. That is always correct.
- **Where it hurts:** It is not the smallest. Most diamonds fit into a table that is there already.
- **The idea:** Count what **cannot** be folded away: boxes, M:N diamonds, double ovals. Then look for 1:1 pairs that melt together.
:::

:::terms{#terms}
- **Minimum number of tables:** The smallest number that loses nothing and keeps one value in each cell. A foreign key may be NULL. Two boxes share a table only if no row stays half empty.
- **To fold (merge):** To store a symbol inside a table that exists already.
- **3NF:** A quality of tables, taught in the chapter on normal forms. The tables made by the rules here have it when the only dependencies come from the keys.
:::

## From the full count to the smallest

You can turn every symbol into tables. Now start with one table for **each** symbol, and fold.

- A diamond with “one” on some side folds into the other side’s table.
- A double diamond folds away: the weak table holds the owner’s key.
- An M:N diamond does **not** fold. One cell cannot hold many partners.
- A double oval does not fold either.

The booking office had 8 boxes and 11 diamonds, each with a “one” on some side. All 11 fold, and 8 tables are left. No smaller number is possible there: no two of its boxes are joined 1:1.

## Can two boxes become one?

This is the only place where the count can fall below the number of boxes. Try it with persons and passports.

:::machine{#fig-merge spec="dbms-02-merge" depth="quick"}
:::

1. **Both sides total:** every row has exactly one partner. One table, no empty cell.
2. **One side partial:** a person without a passport leaves empty cells. Without NULLs you need 2 tables.
3. **Both sides partial:** now even the key can be empty. Two tables, always.

:::intuition{#picture title="Keep this picture" depth="quick"}
Folding a paper map. Diamonds with a “one” fold flat. An M:N diamond is a stiff piece that will not fold. Two boxes fold onto each other only if every person holds exactly one passport.
:::

:::world{#world}
- **Fewer is not always better:** Real designers sometimes keep a 1:1 pair apart, for example to keep passwords away from names.
- **Joins cost time:** Every extra table is one more place to look into. This is why the question is asked at all.
- **In interviews:** “How would you store followers?” is the M:N question in disguise.
:::

## How many tables at least?

**Picture it:** you have about one minute. The diagram has three boxes, three diamonds and a double oval. Do not write tables with columns.

Walk once over the symbols and add 1 for each one that does not fold. Try it with
this library before you press play.

:::machine{#fig-fold spec="dbms-02-fold" depth="quick"}
:::

:::note{#rule-count title="Rule: count what does not fold" depth="quick"}
$$\text{tables} = \text{boxes (strong and weak)} + \text{M:N diamonds} + \text{double ovals} - \text{1:1 pairs total on both sides}$$

- A diamond with **three** lines counts like M:N: its key needs the keys of at least two boxes.
- Attributes on a diamond change nothing: they fold with it.
:::

Now build your own diagram, and guess the number before you look.

:::machine{#fig-lab spec="dbms-02-lab" depth="quick"}
:::

::::example{#ex-factory level="medium" title="Three boxes, three diamonds" depth="quick"}
Factory, Machine, Worker. Factory *has* Machine 1:N. Worker *operates* Machine M:N, with hours. Worker *leads* Factory 1:1, where every factory has a leader and few workers are leaders. Workers have several skills (multivalued). How many tables at least?

:::step{why="Each box needs a table."}
Factory, Machine, Worker: 3
:::

:::step{why="*has* is 1:N and folds into Machine. *operates* is M:N and does not fold."}
$3 + 1 = 4$
:::

:::step{why="*leads* is 1:1 but total only at Factory. It folds into Factory, and the boxes stay two."}
Still 4
:::

:::step{why="The skills are a double oval."}
$4 + 1 = 5$
:::

:::answer
**5 tables.** The hours are a column of *operates*.
:::
::::

**Spot it:** “minimum number of tables”, “minimum number of relations”, “each table in 3NF”.

:::trick{#trick-add-the-stiff title="Add up the stiff pieces" depth="quick"}
Boxes + M:N + double ovals. Do not write columns. Check only one more thing: is there a 1:1 with **two** double lines? Then subtract 1.

- **Works when:** the smallest number is asked, and nothing is said about NULLs.
- **Fails when:** the question allows half-empty rows. Then a 1:1 with **one** double line melts too.
- **Example:** 2 boxes, one 1:N, one M:N: $2 + 0 + 1 = 3$.
:::

::::example{#ex-two-between view="row" level="easy" title="Two diamonds between two boxes" adds="each diamond is judged alone" depth="quick"}
Teacher and Course are joined by *teaches* (1:N) and by *likes* (M:N). How many tables at least?

:::step{why="Teacher and Course need a table each."}
2 tables
:::

:::step{why="*teaches* is 1:N and folds into Course."}
Still 2
:::

:::step{why="*likes* is M:N and does not fold."}
$2 + 1 = 3$
:::

:::answer
**3.**
:::

:::machine{#fig-x-two-between spec="dbms-02-ex-two-between" depth="quick"}
:::
::::

::::example{#ex-passport view="row" level="easy" title="One to one, both sides total" adds="two boxes in one table" depth="quick"}
Each person has exactly one passport, and each passport exactly one person. How many tables?

:::step{why="Every row of one has exactly one row of the other."}
The two rows fold into one.
:::

:::step{why="Neither number ever repeats or is empty."}
`pid` or `pno` can be the key.
:::

:::answer
**1.**
:::

:::machine{#fig-x-passport spec="dbms-02-ex-passport" depth="quick"}
:::
::::

::::example{#ex-half view="row" level="medium" title="One to one, one side total" adds="whether NULLs are allowed changes the answer" depth="quick"}
Every department has a head. Few teachers are heads. How many tables, and how many if half-empty rows are allowed?

:::step{why="Every department has a head, so no cell is empty."}
With the head in Dept there are 2 tables.
:::

:::step{why="There is one row for each teacher, and most have no department."}
With NULLs, 1 table with the key `tid` is enough.
:::

:::answer
**2**, and with half-empty rows **1**. If the question says nothing about NULLs, take 2.
:::

:::machine{#fig-x-half spec="dbms-02-ex-half" depth="quick"}
:::
::::

::::example{#ex-clinic view="row" level="gate" title="A clinic with everything" adds="weak and strong boxes count alike" depth="quick"}
Doctor has several degrees. Doctor treats Patient, M:N. Patient makes Visit, a weak entity set. How many tables at least?

:::step{why="Each box needs a table."}
Doctor, Patient, Visit: 3
:::

:::step{why="*treats* is M:N."}
$3 + 1 = 4$
:::

:::step{why="*makes* is the double diamond and folds."}
Still 4
:::

:::step{why="The degrees are a double oval."}
$4 + 1 = 5$
:::

:::answer
**5.**
:::

:::machine{#fig-x-clinic spec="dbms-02-ex-clinic" depth="quick"}
:::
::::

:::pyq{id="cse-2015-1-cs-41" view="row" title="One m:n and one 1:n" tests="trick-add-the-stiff" depth="quick"}
:::
:::pyq{id="cse-2008-cs-82" view="row" title="An arrow and a weak box" tests="rule-count" depth="quick"}
:::
:::pyq{id="cse-2005-cs-75" view="row" title="Two relationships, two entities" tests="trick-add-the-stiff" depth="quick"}
:::
:::pyq{id="it-2004-it-73" view="row" title="A multivalued attribute" tests="rule-count" depth="quick"}
:::

:::note{#note-arrows title="Arrows in the 2008 diagram" depth="quick"}
The paper draws R1 with an arrowhead at P. As in the notation with arrows, it points at the “one” side: each M has at most one P. R2 is a double diamond with an arrow at P, and N is weak.
:::

:::practice{id="nx-dbms-02-06-q01" view="row" title="A cinema chain" depth="quick"}
:::
:::practice{id="nx-dbms-02-06-q02" view="row" title="One to one, twice" depth="quick"}
:::

## Which columns do they have?

**Picture it:** the second part of a linked question shows four sets of attributes. Only one of them is a table of your answer.

You do not need to find **your** table in the list. It is enough to hold each option against the finished
tables, and to strike it at the first letter that does not fit.

:::machine{#fig-columns spec="dbms-02-columns" depth="quick"}
:::

:::note{#rule-columns title="Rule: which columns a table has" depth="quick"}
- **Box:** its simple attributes, and a foreign key for each “one” partner that folded in.
- **Weak box:** these, and the **full** key of its owner.
- **M:N:** both keys, and the attributes of the diamond. Nothing else.
- **Double oval:** the key of the box, and the value.
:::

::::example{#ex-options-by-hand level="medium" title="Hold the options against the tables" depth="quick"}
A(a1, a2) is N:1 to B(b1, b2). B owns the weak set C with partial key c1 and attribute c2. Which is a table of the smallest design: {a1, b1}, {a1, a2, b1}, {b1, b2, c1}, {c1, c2}?

:::step{why="A is on the many side, so the diamond folds in with the key of B."}
Table of A: {a1, a2, **b1**}
:::

:::step{why="B is on the one side."}
Table of B: {b1, b2}
:::

:::step{why="C is weak and borrows the key of B."}
Table of C: {**b1**, c1, c2}
:::

:::answer
Only **{a1, a2, b1}**. {a1, b1} would be a table for the diamond, which is not needed.
:::
::::

**Spot it:** “correct attribute set for one of the tables”, linked questions of the years 2003 to 2009.

:::trick{#trick-strike-by-key title="Count the foreign keys, not the letters" depth="quick"}
Whose non-key attributes are in the option? That box is the table. Its own attributes must be **complete**, and the only strangers are keys of its “one” partners.

- **Works when:** the options are sets of attributes.
- **Fails when:** the set has no non-key attribute. Then look for an M:N diamond or a double oval.
- **Example:** {x1, x2, y2}: `y2` is no key, and it is a stranger. Strike.
:::

::::example{#ex-option view="row" level="easy" title="Which set is a table?" adds="a stranger must be a key" depth="quick"}
X(x1, x2) is N:1 to Y(y1, y2). Which of {x1, x2, y1} and {x1, y1, y2} is a table?

:::step{why="It has all of X, and the key of Y."}
{x1, x2, y1} fits.
:::

:::step{why="It has all of Y, and `x1`. But one Y has many X."}
{x1, y1, y2} does not fit.
:::

:::answer
**{x1, x2, y1}**.
:::

:::machine{#fig-x-option spec="dbms-02-ex-option" depth="quick"}
:::
::::

::::example{#ex-weak-columns view="row" level="medium" title="The table of a weak entity set" adds="the owner’s other attributes stay at home" depth="quick"}
Bank(bcode, city) owns Branch with partial key brno and attribute address. Is {bcode, city, brno, address} the table of Branch?

:::step{why="The key of the owner comes along."}
`bcode` belongs in the table.
:::

:::step{why="It is not part of the key, and it would stand again for every branch."}
`city` does not belong in it.
:::

:::answer
**No**: {bcode, brno, address}.
:::

:::machine{#fig-x-weak-columns spec="dbms-02-ex-weak-columns" depth="quick"}
:::
::::

::::example{#ex-two-foreign view="row" level="gate" title="Two foreign keys" adds="each folded diamond adds one key" depth="quick"}
Order is N:1 to Customer (`cid`) and N:1 to Shop (`sid`). Order has `ono` and `day`. M:N *contains* joins Order and Item (`ino`), with `count`. Write the columns of Order and of *contains*.

:::step{why="It has its own attributes and two “one” partners."}
Order: {ono, day, cid, sid}
:::

:::step{why="It is M:N: two keys and its attribute."}
*contains*: {ono, ino, count}
:::

:::answer
Order has **4** columns, *contains* has **3**. The customer does not stand in *contains*: the order knows it.
:::
::::

:::pyq{id="cse-2008-cs-83" view="row" title="A table of the 2008 diagram" tests="trick-strike-by-key" depth="quick"}
:::

:::practice{id="nx-dbms-02-06-q03" view="row" title="Tables of a travel agency" depth="quick"}
:::

:::practice{id="nx-dbms-02-06-q04" view="row" title="A weak box and an M:N" depth="quick"}
:::
:::practice{id="nx-dbms-02-06-q05" view="row" title="Counting with a triangle" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- Boxes + M:N diamonds + double ovals − 1:1 pairs that are total on both sides.
- 1:N, N:1 and double diamonds fold away. Attributes on a diamond fold with it.
- A 1:1 with one total side: 2 tables, or 1 if NULLs are allowed. Both partial: 2.
- A box has its own attributes and the keys of its “one” partners.
- An M:N table has both keys and the diamond’s attributes. A weak table has the owner’s key.
:::

From sentences to a diagram, and from the diagram to tables: here is the way once more in one piece.

:::machine{#fig-scene spec="dbms-02-scene" depth="quick"}
:::

Next: the tables are there. What exactly is a table, and what does a DBMS promise about its rows?
