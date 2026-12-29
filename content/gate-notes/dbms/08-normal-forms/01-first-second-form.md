---
id: first-second-form
subject: dbms
chapter: normal-forms
title: First and second normal form
order: 1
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

Asha Verma travels on three trains. The clerk writes `29101, 29205, 29417` into one cell, because there is one line for each passenger. It looks tidy. Then the platform asks: who is on train 29205? The
table holds the answer, and the database cannot find it.

:::why{#why}
- **The problem:** One cell holds a list. The database sees one long text, not three trains.
- **The obvious way:** Search inside the text for `29205`. That reads every row, and no key and no foreign key can guard what stands in there.
- **Where it hurts:** Give each train its own row, and Asha's name is written three times. A cure for one trouble has made another.
- **The idea:** Two tests, one after the other. **1NF** looks into the cells. **2NF** looks at what hangs on only a part of the key.
:::

:::terms{#terms}
- **Atomic:** One value, which the table never takes apart. `29101` is atomic, `29101, 29205` is not.
- **1NF:** Every cell is atomic: no lists, no groups of fields inside a cell.
- **Partial dependency:** A **part** of a candidate key alone gives a non-prime attribute.
- **2NF:** In 1NF, and no partial dependency.
- **Fully dependent:** It needs the whole key, and no part of it is enough.
:::

## Open the cells

Give every value its own row. Then ask again what names a row.

:::machine{#fig-list spec="dbms-08-list" depth="quick"}
:::

- **Before:** `pid` was the key, one row for each passenger.
- **After:** `pid, train_no` is the key. A longer key is the price of single values.
- **Now visible:** `pname` hangs on `pid` alone. It is copied into each of Asha's rows.

## What hangs on half a key?

You want to know which columns make copies. You try to find a test that needs no rows.

1. **Look for repeated values.** *Fails:* a repeated value may be chance. Two passengers are called Ravi Kumar.
2. **Ask what the whole key gives.** *Fails:* a key gives everything. That tells you nothing.
3. **Ask what a part of the key gives.** A part can stand in many rows. Whatever hangs on it is written again in each of them. That is the test.

Try it on the seats of our trains. A seat has a class, and its train has a name.

:::machine{#fig-half spec="dbms-08-half" depth="quick"}
:::

The repair follows from the test. The part takes what hangs on it into a table of its own.

:::machine{#fig-repair spec="dbms-08-repair" depth="quick"}
:::

:::proof{#enough-one-less of="the shortcut: leave out one attribute of the key at a time" depth="deep"}
Suppose some part $P$ of a key $K$ gives a non-prime attribute $a$. Add letters to $P$ until only one letter of $K$ is missing. The larger part still gives $a$, since a larger left side never
loses anything.

So if any part gives something, then a part with **one** letter less than the key does. A key of 3 letters needs 3 closures, not 6.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A door with two locks needs two keys. A cupboard inside opens with just one of them. Whoever keeps things in that cupboard should give it its own small key ring. A column that needs only
half of your key wants its own table.
:::

:::world{#world}
- **Shop bills:** Bill number and item name a line. The customer's city hangs on the bill alone, the item's name on the item alone. So shops keep three tables.
- **Tags in a cell:** `red,blue,xl` in one cell is the most common break of 1NF in real projects.
- **JSON columns:** Many databases store a whole document in one cell. This is a deliberate step out of 1NF, good while nobody searches inside.
:::

## Is it in 1NF?

**Picture it:** an order says `pen, ink` in one cell. You are asked how many orders contain a pen. You open each cell with scissors and count the pieces. The database has no scissors: it only
compares whole cells.

- A list in a cell: **not** 1NF.
- Fields inside a field, such as an address with street and city: **not** 1NF. Make columns of them.
- Long keys, several keys, foreign keys: 1NF does not care.

:::machine{#fig-order spec="dbms-08-order" depth="quick"}
:::

:::note{#rule-atomic title="Rule: 1NF is about values, never about keys" depth="quick"}
Each cell holds **one** value from its domain. How long the key is, how many keys there are and what other tables point to is a different question.
:::

::::example{#ex-one-nf level="medium" title="How many rows after the repair?" depth="quick"}
A table `course(id, title, books)` has 3 rows. The cells of `books` hold 2, 3 and 1 books. Bring it into 1NF. How many rows, and which key?


:::step{why="Each book gets a row of its own."}
$2 + 3 + 1 = 6$ rows
:::

:::step{why="`id` now stands in several rows. Only with the book does it name one."}
Key: `id, book`
:::

:::answer
**6 rows, key `id, book`.** The title is now copied, and that is the topic of the next test.
:::
::::

**Spot it:** “multi-valued”, “composite”, “set-valued attribute”, “atomic”, or statements about what 1NF allows.

:::trick{#trick-cell-or-key title="Is the statement about cells or about keys?" depth="quick"}
Sort each statement: does it speak about what is **in a cell**, or about **keys**? 1NF decides only the first kind.

- **Works when:** the question lists general statements about 1NF.
- **Fails when:** the statement is about 2NF and above. There the keys decide.
- **Example:** “A 1NF table cannot have two candidate keys”: about keys, so 1NF does not forbid it. False.
:::

::::example{#ex-phones view="row" level="easy" title="Two phones" adds="the key grows when a list is opened" depth="quick"}
`person(id, name, phone)`: Asha has the phones 98 and 70 in one cell. What changes when the table goes into 1NF?


:::step{why="Two values need two rows."}
$(1, \text{Asha}, 98)$ and $(1, \text{Asha}, 70)$
:::

:::step{why="`id` stands twice now."}
Key: `id, phone`
:::

:::answer
The key grows from `id` to **`id, phone`**, and the name is copied.
:::

:::machine{#fig-x-phones spec="dbms-08-ex-phones" depth="quick"}
:::
::::

::::example{#ex-nested view="row" level="medium" title="Papers of a year" adds="count rows from the lists" depth="quick"}
Roll 1 has papers DB and CN, roll 2 has DB and OS, roll 3 has OS, each list in one cell. How many rows in 1NF?


:::step{why="One row for each pair of roll and paper."}
$2 + 2 + 1$
:::

:::answer
**5 rows**, with the key `roll, paper`.
:::

:::machine{#fig-x-nested spec="dbms-08-ex-nested" depth="quick"}
:::
::::

::::example{#ex-three-columns view="row" level="gate" title="Three columns for three phones" adds="atomic cells can still hide a list" depth="quick"}
A designer avoids lists with the columns `phone1`, `phone2`, `phone3`. Is this in 1NF, and is it good?


:::step{why="Every cell holds one phone or nothing."}
By the test: 1NF
:::

:::step{why="“Whose number is 70?” must look into three columns, and a fourth phone has no place."}
The list is still there, lying on its side.
:::

:::answer
**In 1NF, and still a poor design.** Phones belong into rows of their own.
:::
::::

:::pyq{id="cse-2024-1-cs-12" view="row" title="What does 1NF allow?" tests="trick-cell-or-key" depth="quick"}
:::
:::practice{id="nx-dbms-08-01-q01" view="row" title="Which one breaks 1NF?" depth="quick"}
:::
:::practice{id="nx-dbms-08-01-q02" view="row" title="Rows after flattening" depth="quick"}
:::

## Find the partial dependency

**Picture it:** the key is $AB$. Cover $A$ with your hand and look at what $B$ still gives by itself. Then cover $B$ and look at $A$. If a **non-prime** attribute lights up in one of the two
looks, the table is not in 2NF.

:::machine{#fig-parts spec="dbms-08-parts" depth="quick"}
:::

:::note{#rule-partial title="Rule: not in 2NF" depth="quick"}
$$P \subsetneq K,\quad P \to a,\quad a \text{ non-prime}$$

One such dependency is enough. $K$ is **any** candidate key, not only the primary key. What a part gives by a chain counts too, so take the closure $P^+$.
:::

::::example{#ex-partial level="medium" title="Test one table for 2NF" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$, $B \to D$, $D \to E$. Is it in 2NF?


:::step{why="$A$ and $B$ are given by nothing, and $AB$ reaches all."}
Only key: $AB$. Non-prime: $C, D, E$
:::

:::step{why="Look at each half alone."}
$A^+ = A$ and $B^+ = BDE$
:::

:::step{why="$D$ and $E$ are non-prime, and $B$ is only a part of the key."}
$B \to DE$ is partial
:::

:::answer
**Not in 2NF.** Repair: $BDE$ becomes one table, $ABC$ stays.
:::
::::

**Spot it:** a key of two or more attributes, and an arrow whose left side is only one of them.

:::trick{#trick-single-key title="All keys single: 2NF for free" depth="quick"}
If every candidate key has just one attribute, there is no part that could give something. The table is in 2NF at once.

- **Works when:** you know **all** candidate keys, and all are single.
- **Fails when:** one further key has two attributes: with $A \to BCD$, $BC \to A$ and $B \to D$ the key $BC$ breaks 2NF.
- **Example:** $A \to B$, $B \to C$: key $A$, so 2NF. It still fails 3NF.
:::

:::trick{#trick-left-in-key title="Look for a left side inside the key" depth="quick"}
Hold each left side against the keys. If it is a proper part of a key and its right side is non-prime, you are done: 1NF only.

- **Works when:** the keys are known. One hit decides, so stop there.
- **Fails when:** the right side is prime: $AB \to CD$, $C \to A$ has $C$ inside the key $BC$, and 2NF holds.
- **Example:** key $AB$, arrow $B \to G$, $G$ in no key: not in 2NF.
:::

::::example{#ex-half view="row" level="easy" title="One half gives something" adds="a hit in the second look" depth="quick"}
$R(A, B, C, D)$ with $AB \to C$ and $B \to D$. 2NF?


:::step{why="The key is $AB$."}
$D$ is non-prime.
:::

:::step{why="$B$ alone gives $D$."}
partial
:::

:::answer
**No**, 1NF only.
:::
::::

::::example{#ex-prime-part view="row" level="medium" title="The half gives a prime one" adds="2NF does not mind prime attributes" depth="quick"}
$R(A, B, C, D)$ with $AB \to CD$ and $D \to B$. 2NF?


:::step{why="$D$ can replace $B$."}
Keys: $AB$ and $AD$
:::

:::step{why="$D$ is a part of the key $AD$, and it gives $B$. But $B$ is prime."}
allowed
:::

:::step{why="$A^+ = A$ and $B^+ = B$ give nothing."}
no partial dependency
:::

:::answer
**Yes, in 2NF.**
:::

:::machine{#fig-x-prime-part spec="dbms-08-ex-prime-part" depth="quick"}
:::
::::

::::example{#ex-goes-on view="row" level="gate" title="The half goes further" adds="a chain hangs on the half too" depth="quick"}
$R(A, B, C, D, E)$ with $AB \to C$, $B \to D$, $D \to E$. A student moves only $B, D$ out and leaves $E$ behind in $ABCE$. In 2NF now?


:::step{why="In $ABCE$ the key is $AB$. $B$ gives $D$, and $D$ gives $E$, although $D$ has left."}
$B \to E$ still holds there.
:::

:::answer
**No.** Take the whole closure of the half along: $BDE$ and $ABC$.
:::

:::machine{#fig-x-goes-on spec="dbms-08-ex-goes-on" depth="quick"}
:::
::::

:::pyq{id="it-2008-it-62" view="row" title="Seven attributes, five arrows" tests="trick-left-in-key" depth="quick"}
:::
:::pyq{id="it-2005-cs-22" view="row" title="Five fields" tests="trick-left-in-key" depth="quick"}
:::
:::pyq{id="cse-2003-cs-85" view="row" title="Only four of the columns" tests="rule-partial" depth="quick"}
:::
:::pyq{id="cse-1997-a-49" view="row" title="Two halves, two arrows" tests="trick-left-in-key" depth="quick"}
:::
:::practice{id="nx-dbms-08-01-q03" view="row" title="How many partial dependencies?" depth="quick"}
:::
:::practice{id="nx-dbms-08-01-q04" view="row" title="The part that gives most" depth="quick"}
:::

## What is it when the key changes?

**Picture it:** a bookshop keeps `isbn → title, price`. Then it opens a second shop with its own prices. The key must grow to `isbn, shop`. Nobody has touched the title, and suddenly it hangs on
only half of the key.

:::machine{#fig-new-key spec="dbms-08-new-key" depth="quick"}
:::

:::note{#rule-key-change title="Rule: test again from the start" depth="quick"}
The form belongs to the table **with its dependencies**. A new column can lengthen the key, and then old arrows start from a part of it.
:::

::::example{#ex-key-change level="medium" title="A new column" depth="quick"}
`room(no, floor, beds)` has `no → floor, beds`. A second hostel opens, and room numbers repeat. A column `hostel` is added: `hostel, no → beds`, and the first digit still gives the floor: `no → floor`.
Which form?


:::step{why="The number alone names no row now."}
Key: `hostel, no`
:::

:::step{why="`floor` needs only `no`."}
partial
:::

:::answer
**1NF only.** Before, it was fine: the key had one attribute.
:::
::::

**Spot it:** “the primary key is changed to …”, “an attribute is added”, two versions of one table.

:::trick{#trick-new-parts title="Which old arrow starts inside the new key?" depth="quick"}
Write down the old arrows. Mark each one whose left side is now a **proper part** of the key.

- **Works when:** the old facts still hold after the change.
- **Fails when:** the new column also ends an old fact: if the title differed in each shop, `isbn → title` would be gone.
- **Example:** key `isbn` becomes `isbn, shop`: `isbn → title` is now partial.
:::

::::example{#ex-single view="row" level="easy" title="A key of one attribute" adds="no halves, no partial dependency" depth="quick"}
`student(roll, name, dept, building)` with `roll → name, dept` and `dept → building`. Is it in 2NF?


:::step{why="The only key is `roll`."}
It has no parts.
:::

:::answer
**Yes.** The building is still copied: that is the next lesson.
:::

:::machine{#fig-x-single spec="dbms-08-ex-single" depth="quick"}
:::
::::

::::example{#ex-added view="row" level="medium" title="A flight gets a date" adds="a longer key turns old arrows partial" depth="quick"}
`flight(no, from, to)` has the key `no`. Each day needs its pilot, so `date` and `pilot` are added. Which form now?


:::step{why="`no, date` gives the pilot."}
Key: `no, date`
:::

:::step{why="`from` and `to` need only `no`."}
partial
:::

:::answer
**1NF only.** The days belong into a second table.
:::

:::machine{#fig-x-added spec="dbms-08-ex-added" depth="quick"}
:::
::::

::::example{#ex-all-key view="row" level="gate" title="The key swallows everything" adds="without non-prime attributes 2NF cannot fail" depth="quick"}
A table `takes(roll, course, day)` has no useful dependency at all. Which attributes could break 2NF?


:::step{why="Nothing is given, so all three must be in the key."}
All prime
:::

:::step{why="2NF asks only about non-prime attributes."}
There are none.
:::

:::answer
**None.** The table is in 2NF, and in every form up to BCNF.
:::
::::

:::pyq{id="cse-1998-b-78-a" view="row" title="Books and authors, first key" tests="trick-single-key" depth="quick"}
:::
:::pyq{id="cse-1998-b-78-b" view="row" title="Books and authors, new key" tests="trick-new-parts" depth="quick"}
:::
:::practice{id="nx-dbms-08-01-q05" view="row" title="A second key appears" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- 1NF: one value in each cell. Keys do not matter.
- Opening a list makes more rows and a longer key.
- 2NF: no proper part of **any** candidate key gives a **non-prime** attribute.
- Test each key with one letter left out, and take the closure.
- All keys single, or all attributes prime: 2NF for free.
- Repair: the part and its closure become a table. The part stays behind as a link.
:::

Next: the copies that no half of a key explains.
