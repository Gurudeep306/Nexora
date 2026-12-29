---
id: select-project
subject: dbms
chapter: relational-algebra
title: "Selection and projection"
order: 1
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, selection and projection)."
updated: "2026-12-26"
---

A train from Delhi is cancelled. The booking office asks: “Which passengers live in Delhi? Only the names, please.” The passenger table has 8 rows and 4 columns, and the answer is 3 names. How do you tell a machine what to leave out?

:::why{#why}
- **The problem:** One table holds everything. Every question wants a small part of it: some rows, some columns, sometimes from two tables together.
- **The obvious way:** Write a program for each question: open the file, go through the rows, test, print.
- **Where it hurts:** Ten questions are ten programs. None of them can use the answer of another, and nobody can tell whether two of them always give the same answer.
- **The idea:** Take a few small operations that each turn a table into a table. Then you can chain them, and reason about the chain as with numbers. That is **relational algebra**.
:::

:::terms{#terms}
- **Relation:** A table: named columns and a **set** of rows. No row stands twice, and the rows have no order.
- **Selection $\sigma$ (sigma):** Keeps the rows that pass a test.
- **Projection $\pi$ (pi):** Keeps the named columns.
- **Expression:** Operators written inside each other, such as $\pi_{name}(\sigma_{city = Delhi}(passenger))$.
- **Degree and cardinality:** The number of columns, and the number of rows.
:::

## Ask every row the same question

You go down the list with a finger. At each row you ask: Delhi? If yes, you copy the row. That is all that $\sigma$ does.

:::machine{#fig-sel-walk spec="dbms-04-sel-walk" depth="quick"}
:::

- The test is written under the sign: $\sigma_{city = Delhi}(passenger)$. It may join several tests with $\wedge$ (and), $\vee$ (or) and $\neg$ (not).
- It sees **one row at a time**. “Higher than the average” is no test for $\sigma$, because it needs the other rows as well.
- Nothing happens to the columns. The degree stays, the number of rows stays or shrinks.

## Close the columns nobody asked for

The office wants names, not the whole row. So you cover the other columns with a sheet of paper.

:::machine{#fig-sel-close spec="dbms-04-sel-close" depth="quick"}
:::

- Under a small sheet two rows can look the same. A relation is a set, so equal rows become **one**.
- That is why $\pi$ can make a table shorter, although it never tests a row.
- SQL does not do this by itself: it keeps the copies until you write `DISTINCT`.

A warning about names: the SQL word `SELECT` picks **columns**, so it is $\pi$. The operator called selection is SQL’s `WHERE`.

## Tables in, tables out

Each operator takes a table and gives a table. So the result of one can go straight into the next, and any question becomes a chain. The chapter adds the other links one by one:

1. **Two tables of the same shape:** $\cup$, $-$ and $\cap$, and $\rho$ to give a new name.
2. **Two different tables:** the product $\times$ and the joins $\bowtie$, with and without lonely rows.
3. **“For all”:** the division $\div$.
4. **Reading and writing** whole questions, and what algebra cannot say.

Five of these are enough to build the rest: $\sigma$, $\pi$, $\times$, $\cup$ and $-$, with $\rho$ for names.

:::intuition{#picture title="Keep this picture" depth="quick"}
A table on paper and two tools. $\sigma$ is a pair of scissors that cuts out **whole rows**. $\pi$ is a sheet that covers **whole columns**, and what looks the same afterwards is the same.
:::

:::world{#world}
- **Inside a database:** Every query you type is turned into a tree of such operators. In PostgreSQL, `EXPLAIN` prints it, with a “Filter” line where a $\sigma$ stands.
- **A spreadsheet:** A filter is $\sigma$. Hiding columns is a $\pi$ that forgets to remove the copies.
- **Column stores:** Databases for reports keep each column by itself on the disk, so that a $\pi$ reads only what it needs.
:::

## What does the expression leave?

**Picture it:** a colleague hands you an expression with three signs and brackets inside brackets. You do not have to understand it at once. You only have to know where to put
your finger first: at the **innermost** table.

- Work from the inside out. After each operator, write down which columns are left and how many rows.
- At each $\pi$, look for equal rows and strike the copies.

:::machine{#fig-sel-chain spec="dbms-04-sel-chain" depth="quick"}
:::

:::note{#rule-sizes title="Rule: what each operator can do to the size" depth="quick"}
$$0 \le |\sigma_\theta(r)| \le |r| \qquad 1 \le |\pi_X(r)| \le |r| \;\text{ for } r \ne \varnothing$$

$|r|$ is the number of rows. $\sigma$ may leave nothing. $\pi$ leaves at least one row of a table that has any, and it leaves **all** of them when $X$ contains a key.
:::

::::example{#ex-chain level="medium" title="Which rows, which columns?" depth="quick"}
$fare(train\_no, class, amount)$ has 7 rows. The five under 1200 rupees are $(29101, CC, 540)$, $(29102, CC, 540)$, $(29205, 3A, 1180)$, $(29206, 3A, 1180)$ and $(29311, SL, 310)$. What is $\pi_{class}(\sigma_{amount < 1200}(fare))$?


:::step{why="Inside first: which rows pass the test?"}
the five rows above
:::

:::step{why="Cover the train and the amount."}
CC, CC, 3A, 3A, SL
:::

:::step{why="A set holds each class only once."}
$\{CC, 3A, SL\}$
:::

:::answer
**3 rows.** Five rows passed $\sigma$, and $\pi$ made some of them equal.
:::
::::

Now you: choose the three missing pieces.

:::machine{#fig-sel-fill spec="dbms-04-sel-fill" depth="quick"}
:::

**Spot it:** “how many tuples”, “what does the query return”, or “explain in one English sentence”, with $\sigma$ and $\pi$ around one or more tables.

:::trick{#trick-inside-out title="Say it as a sentence, from the inside" depth="quick"}
Read $\sigma$ as “those with …” and $\pi$ as “only their …”. The innermost table is what the sentence is about, the outermost $\pi$ is what it reports.


- **Works when:** each operator uses columns that are still there.
- **Fails when:** two parts are subtracted. Then the sentence turns round: “those who are **not** …”.
- **Example:** $\pi_{name}(\sigma_{city = Delhi}(passenger))$: passengers, those from Delhi, only their names.
:::

:::trick{#trick-key-in-pi title="A key in π: no copies to look for" depth="quick"}
If the kept columns contain a key, count the rows and stop. Otherwise count the **different** values.


- **Works when:** the key belongs to the table on which $\pi$ works.
- **Fails when:** the key was closed earlier. In $\pi_{city}(\pi_{pid, city}(passenger))$ the outer $\pi$ has no `pid`, so rows melt.
- **Example:** $\pi_{pid, city}(passenger)$ has 8 rows, $\pi_{city}(passenger)$ has 4.
:::

::::example{#ex-copies view="row" level="easy" title="How many prices?" adds="π counts different values, not rows" depth="quick"}
The seven fares are 540, 540, 1180, 1180, 310, 2150 and 1490 rupees. How many rows has $\pi_{amount}(fare)$?


:::step{why="Cover the other column."}
seven numbers
:::

:::step{why="540 and 1180 stand twice."}
Two of them go.
:::

:::answer
**5 rows.**
:::

:::machine{#fig-sel-x-copies spec="dbms-04-sel-x-copies" depth="quick"}
:::
::::

::::example{#ex-null view="row" level="medium" title="A row without a value" adds="NULL passes neither a test nor its opposite" depth="quick"}
Eight passengers, each with another phone number, and Imran has given none (NULL). How many rows has $\sigma_{phone \ne x}(passenger)$, where $x$ is the number of Asha?


:::step{why="NULL compared with anything is neither true nor false."}
Imran does not pass.
:::

:::step{why="Asha fails, everybody else passes."}
$8 - 2$
:::

:::answer
**6**, not 7. Together with the one row of $\sigma_{phone = x}$ that is 7 of 8. Exam questions usually say that there are no NULLs.
:::

:::machine{#fig-sel-x-null spec="dbms-04-sel-x-null" depth="quick"}
:::
::::

::::example{#ex-both view="row" level="gate" title="Test on one column, keep the others" adds="copies are looked for after the test, not before" depth="quick"}
$r(A, B, C)$ with key $A$ holds $(1, 5, x)$, $(2, 5, y)$, $(3, 7, x)$, $(4, 5, x)$, $(5, 9, y)$. How many tuples has $\pi_{B, C}(\sigma_{A > 1 \wedge B < 9}(r))$?


:::step{why="The first row fails $A > 1$, the last one $B < 9$."}
$(2, 5, y)$, $(3, 7, x)$, $(4, 5, x)$
:::

:::step{why="Close $A$: is one pair there twice?"}
$(5, y)$, $(7, x)$, $(5, x)$: no
:::

:::answer
**3.** In the whole table $(5, x)$ stands twice, but one of its two rows was cut out before.
:::

:::machine{#fig-sel-x-both spec="dbms-04-sel-x-both" depth="quick"}
:::
::::

::::example{#ex-bounds view="row" level="gate" title="Only the numbers are given" adds="the most and the fewest rows from counts alone" depth="quick"}
$R(A, B, C)$ has key $A$ and 100 tuples. $B$ takes 5 different values in it and $C$ takes 4. What are the largest and the smallest size of $\pi_{B, C}(R)$?


:::step{why="At most every combination."}
$5 \times 4 = 20$, and 100 rows are enough for that
:::

:::step{why="Each of the 5 values of $B$ must appear at least once, and 4 of them can bring all values of $C$."}
at least 5
:::

:::answer
**20 and 5.** And $\pi_{A, B}(R)$ has exactly 100, because $A$ is a key.
:::
::::

:::note{#note-joins-ahead title="A sign you meet in lesson 3" depth="quick"}
The question of 1996 uses $\bowtie$. For now read it as “write the rows that belong together side by side”.
:::

:::pyq{id="cse-1996-b-76" view="row" title="Two queries on a library" tests="trick-inside-out" depth="quick"}
:::

:::practice{id="nx-dbms-04-01-q01" view="row" title="Rows after σ and π" depth="quick"}
:::
:::practice{id="nx-dbms-04-01-q02" view="row" title="Smallest and largest projection" depth="quick"}
:::
:::practice{id="nx-dbms-04-01-q03" view="row" title="Which statements hold?" depth="quick"}
:::

## Swapping and merging σ and π

**Picture it:** you may cover the columns first and then cut out the rows. But if you have covered the city, how will you find
the passengers from Delhi? The question can only be asked while its column is still there.

- Two $\sigma$ in a row: a row must pass both, in any order. One $\sigma$ with $\wedge$ does the same.
- Two $\pi$ in a row: the outer one decides. The inner one only had to keep what the outer one wants.
- $\sigma$ and $\pi$: look at the columns of the test.

:::machine{#fig-sel-swap spec="dbms-04-sel-swap" depth="quick"}
:::

:::note{#rule-laws title="Rule: four rewrites" depth="quick"}
$$\sigma_{F_1}(\sigma_{F_2}(r)) = \sigma_{F_1 \wedge F_2}(r)$$

$$\pi_{X}(\pi_{Y}(r)) = \pi_{X}(r) \;\text{ when } X \subseteq Y$$

$$\pi_{X}(\sigma_{F}(r)) = \sigma_{F}(\pi_{X}(r)) \;\text{ when } F \text{ uses only columns of } X$$

$$\sigma_F(r \cup s) = \sigma_F(r) \cup \sigma_F(s)$$

A database uses these to do the same work on fewer rows and columns. The third one read from right to left is always safe: if $\sigma$ could be asked after $\pi$, it can be asked before.
:::

::::example{#ex-swap level="medium" title="May they change places?" depth="quick"}
$R(A, B, C)$. Which of these may be written with $\sigma$ inside instead of outside, and which with $\pi$ inside: $\sigma_{A > 3}(\pi_{A, B}(R))$ and $\pi_{A, B}(\sigma_{C > 3}(R))$?


:::step{why="The test of the first reads $A$, and $\pi$ keeps $A$."}
$\pi_{A, B}(\sigma_{A > 3}(R))$ is the same.
:::

:::step{why="The test of the second reads $C$, and $\pi$ would close it."}
$\sigma_{C > 3}(\pi_{A, B}(R))$ cannot even be asked.
:::

:::answer
**Only the first pair may be swapped.**
:::
::::

**Spot it:** “optimised version of the expression”, “which transformation is incorrect”, “always equal to”. The options differ in the order, in $\wedge$ and $\vee$, or in the columns under $\pi$.

:::trick{#trick-columns-first title="Check the columns, not the meaning" depth="quick"}
Write the columns of the test beside the columns under $\pi$. If the test needs one that $\pi$ closes, the swap is wrong, and you need no example rows.


- **Works when:** $\sigma$ stands next to $\pi$ on one table.
- **Fails when:** the rows are changed by something else in between, such as a $-$. Then the columns can fit and the answers still differ.
- **Example:** $\pi_{A}(\sigma_{B = 1}(R))$: the test needs $B$, so $\sigma_{B = 1}(\pi_{A}(R))$ is wrong.
:::

:::trick{#trick-outer-wins title="The outer π wins, and tests add up with ∧" depth="quick"}
Strike every inner $\pi$, and write all tests into one $\sigma$ with $\wedge$ between them.


- **Works when:** $\sigma$ and $\pi$ are the only operators in the chain.
- **Fails when:** the two $\sigma$ stand beside each other with $\cup$ between them. Then the tests are joined with $\vee$.
- **Example:** $\pi_{A}(\pi_{A, B}(\sigma_{F}(\sigma_{G}(r)))) = \pi_{A}(\sigma_{F \wedge G}(r))$
:::

::::example{#ex-or view="row" level="easy" title="One σ with “or”" adds="∨ inside a test is a ∪ outside" depth="quick"}
Write $\sigma_{city = Delhi \vee pid < 3}(passenger)$ with two selections.


:::step{why="Which rows pass?"}
Those from Delhi, and those with a number under 3.
:::

:::step{why="Somebody who passes both must stand there once."}
$\cup$ takes care of it.
:::

:::answer
$\sigma_{city = Delhi}(passenger) \cup \sigma_{pid < 3}(passenger)$
:::

:::machine{#fig-sel-x-or spec="dbms-04-sel-x-or" depth="quick"}
:::
::::

::::example{#ex-invalid view="row" level="medium" title="Two projections in a row" adds="the outer columns must be inside the inner ones" depth="quick"}
$R(A, B, C)$. Which of $\pi_{A}(\pi_{A, B}(R))$, $\pi_{A, B}(\pi_{A}(R))$ and $\pi_{A, C}(\pi_{B, C}(R))$ are valid expressions?


:::step{why="The inner $\pi$ closes columns for good."}
After $\pi_{A}$ there is no $B$, after $\pi_{B, C}$ there is no $A$.
:::

:::answer
**Only the first**, and it equals $\pi_{A}(R)$.
:::
::::

::::example{#ex-minus view="row" level="gate" title="π does not go into a difference" adds="closing a column can make different rows equal" depth="quick"}
Is $\pi_{A}(r - s) = \pi_{A}(r) - \pi_{A}(s)$ for all $r(A, B)$ and $s(A, B)$?


:::step{why="Take rows with the same $A$ and another $B$."}
$r = \{(1, x), (2, y)\}$, $s = \{(1, z)\}$
:::

:::step{why="On the left $(1, x) \ne (1, z)$, so nothing is taken away."}
$\{1, 2\}$
:::

:::step{why="On the right 1 meets 1."}
$\{2\}$
:::

:::answer
**No.** $\sigma$ does go into a difference, and $\pi$ goes into a union.
:::

:::machine{#fig-sel-x-minus spec="dbms-04-sel-x-minus" depth="quick"}
:::
::::

::::example{#ex-count-tests view="row" level="gate" title="Sizes of two tests" adds="∧ and ∨ share the rows between them" depth="quick"}
On a table of 50 rows without NULLs, $\sigma_{F}$ keeps 30 rows and $\sigma_{G}$ keeps 25. What are the possible sizes of $\sigma_{F \wedge G}$?


:::step{why="$F \vee G$ keeps $30 + 25$ minus the rows counted twice, and at most 50."}
at least 5 rows pass both
:::

:::step{why="At most all of the smaller group."}
at most 25
:::

:::answer
**From 5 to 25.** $\sigma_{F}(\sigma_{G}(r))$ is the same table.
:::
::::

:::pyq{id="cse-2014-3-cs-21" view="row" title="The shorter form of a chain" tests="trick-outer-wins" depth="quick"}
:::
:::pyq{id="cse-1998-a-54" view="row" title="One transformation is wrong" tests="trick-columns-first" depth="quick"}
:::

:::note{#note-1998 title="GATE CSE 1998: small letters" depth="quick"}
The subscripts of this question are hard to read in the old print. The text here is the version printed in most collections, and only option D has a test that may read a closed column.
:::

:::practice{id="nx-dbms-04-01-q04" view="row" title="The shorter form" depth="quick"}
:::
:::practice{id="nx-dbms-04-01-q05" view="row" title="Which rewrites are always right?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\sigma$ cuts rows, $\pi$ covers columns. Both give a table again, so they chain.
- Work from the inside out: columns left, rows left.
- $\pi$ removes copies. With a key inside there are none.
- NULL passes no comparison.
- $\sigma\sigma$ is one $\sigma$ with $\wedge$. Of $\pi\pi$ only the outer one counts.
- $\sigma$ may change places with $\pi$ when $\pi$ keeps the columns of the test.
- $\pi$ goes into $\cup$, but not into $-$.
:::

Next: two tables of the same shape, and how to take one from the other.
