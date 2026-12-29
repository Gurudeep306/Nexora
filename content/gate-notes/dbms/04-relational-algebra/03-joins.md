---
id: joins
subject: dbms
chapter: relational-algebra
title: "Products and joins"
order: 3
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 38
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, products and joins)."
updated: "2026-12-26"
---

The conductor sees booking 4104 on the screen: passenger 2, train 29101. Who is passenger 2? The name stands in another table. A person looks there and comes back with “Ravi Kumar”. How do you tell a machine to go and look?

:::why{#why}
- **The problem:** A good database keeps each fact once, so the facts of one answer lie in different tables.
- **The obvious way:** Keep one wide table with everything in it. Then name and phone number stand in every booking of Ravi Kumar.
- **Where it hurts:** The phone number changes, and you must find all those rows. Miss one, and the database says two things.
- **The idea:** Keep the tables apart, and put rows side by side only when a question needs it. Lay **every** row beside **every** row, then keep the pairs that belong together.
:::

:::terms{#terms}
- **Product $r \times s$:** Every row of $r$ beside every row of $s$. With $m$ and $n$ rows it has $m \cdot n$ rows.
- **Theta join $r \bowtie_{\theta} s$:** The pairs that pass the test $\theta$: $\sigma_{\theta}(r \times s)$.
- **Equijoin:** A theta join whose test has only $=$ in it.
- **Natural join $r \bowtie s$:** Equal in **all** columns with the same name, and each such column is written once.
- **Dangling row:** A row that finds no partner. A join drops it.
:::

## Every row beside every row

You put a finger on the first booking and walk along all passengers. Then the second booking, and again all passengers. That is the product. Most of the pairs are nonsense: a booking beside somebody who never made it.

:::machine{#fig-join-walk spec="dbms-04-join-walk" depth="quick"}
:::

- The join is the product with the nonsense left out. It is written as one sign because nobody wants the rest.
- A row without a partner disappears **silently**. Zoya is a passenger, but the answer does not know it. Lesson 5 brings such rows back.
- NULL is not equal to anything, not even to another NULL. So it never finds a partner.

## The names decide

The natural join has no test written on it. It takes the test from the **column names**.

:::machine{#fig-join-names spec="dbms-04-join-names" depth="quick"}
:::

1. Same name in both tables: these columns must agree, **all** of them.
2. No common name: there is nothing to compare, and the join is the whole product.
3. The degree is $|R| + |S|$ minus the number of common columns.

An equijoin compares the same values but keeps both columns. So $r \bowtie_{r.B = s.B} s$ has one column more than $r \bowtie s$.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two rows of people at a dance. The product is everybody dancing once with everybody. A join has a rule at the door: only pairs with the same number on their ticket. Whoever has a number that nobody else has goes home.
:::

:::world{#world}
- **Every business database:** An order row has a customer number and a product number. The bill you read is a join of three tables.
- **An accident in SQL:** `NATURAL JOIN` on two tables that both got a column `created_at`: now rows must also agree in the second they were made, and the result is empty. That is why people write the condition out.
- **An accident without a test:** Forget the condition between two tables of 10 000 rows, and the product has 100 million.
:::

## How many tuples come out?

**Picture it:** you do not have to write all pairs. Sort both tables into heaps by the common value. Two rows with a 1 on the left, three on the right: each of the two meets each of the three. That heap gives six rows.

:::machine{#fig-join-groups spec="dbms-04-join-groups" depth="quick"}
:::

:::note{#rule-count title="Rule: one product per common value" depth="quick"}
$$|r \bowtie s| = \sum_{v} r_v \cdot s_v$$

$r_v$ and $s_v$ count the rows with the value $v$ in the common column. A value that is missing on one side adds $0$. With several common columns, $v$ is the whole combination.
:::

::::example{#ex-heaps level="medium" title="Heaps, then the test" depth="quick"}
$R(A, B) = \{(1, 10), (1, 30), (2, 20), (4, 50)\}$ and $S(A, C) = \{(1, 20), (1, 40), (1, 60), (2, 10), (3, 70)\}$. How many tuples has $\sigma_{B < C}(R \bowtie S)$?


:::step{why="Heaps: the value 1 has 2 and 3 rows, the value 2 has 1 and 1."}
$2 \cdot 3 + 1 \cdot 1 = 7$ pairs
:::

:::step{why="In heap 1, compare 10 and 30 with 20, 40, 60."}
$3 + 2 = 5$ pass
:::

:::step{why="In heap 2, compare 20 with 10."}
$0$ pass
:::

:::answer
**5 tuples.** The join alone has 7.
:::
::::

**Spot it:** two or three small tables with rows, and “how many tuples”. Often a $\sigma$, a $\pi$ or a $-$ stands around the join.

:::trick{#trick-heap title="Heaps, not pairs" depth="quick"}
Write each common value once and beside it “how many left × how many right”. Add up. Only then look at the other tests.


- **Works when:** the join compares with $=$.
- **Fails when:** the test has $<$ or $\vee$. Then there are no heaps.
- **Example:** $1: 2 \cdot 3$, $2: 1 \cdot 1$, together 7.
:::

:::trick{#trick-hold-one title="“Or” and <: hold one row still" depth="quick"}
Take each row of the **smaller** table and count the partners that pass. With $\vee$, first see whether this row alone makes the test true: then everybody passes.


- **Works when:** the test is not a plain $=$.
- **Fails when:** you count both halves of an “or” and add them. Pairs that pass both would be counted twice.
- **Example:** $A.Id > 40 \vee C.Id < 15$: a row with $C.Id = 10$ meets everybody.
:::

::::example{#ex-two-common view="row" level="easy" title="Two common columns" adds="all common names must agree, not just one" depth="quick"}
$p(A, B) = \{(1, 1), (1, 2), (2, 2)\}$ and $q(A, B, C) = \{(1, 2, 7), (2, 1, 8), (2, 2, 9)\}$. How many tuples has $p \bowtie q$?


:::step{why="The common names are $A$ and $B$."}
Compare the pairs $(A, B)$.
:::

:::step{why="$(1, 2)$ and $(2, 2)$ stand on both sides."}
one partner each
:::

:::answer
**2.** Its degree is 3, not 5. Comparing only $A$ would give 4 pairs.
:::

:::machine{#fig-join-x-two spec="dbms-04-join-x-two" depth="quick"}
:::
::::

::::example{#ex-less-than view="row" level="medium" title="Joining with <" adds="no heaps: count for each row" depth="quick"}
$r(A) = \{1, 3, 5\}$ and $s(B) = \{2, 4, 6\}$. How many tuples has $r \bowtie_{A < B} s$?


:::step{why="1 is smaller than all three."}
3 pairs
:::

:::step{why="3 is smaller than 4 and 6, and 5 only than 6."}
$2 + 1$ pairs
:::

:::answer
**6 of 9.**
:::

:::machine{#fig-join-x-less spec="dbms-04-join-x-less" depth="quick"}
:::
::::

::::example{#ex-three-tables view="row" level="gate" title="Three tables in a chain" adds="count the first join by the next common value" depth="quick"}
$r(A, B)$ has 2 rows with $B = 1$ and 3 rows with $B = 2$. $s(B, C)$ is $\{(1, x), (1, y), (2, x)\}$. $t(C, D)$ has 4 rows with $C = x$ and 1 row with $C = y$. How many tuples has $r \bowtie s \bowtie t$?


:::step{why="Follow each row of $s$, because it touches both sides."}
$(1, x): 2 \cdot 4$, $(1, y): 2 \cdot 1$, $(2, x): 3 \cdot 4$
:::

:::step{why="Add them."}
$8 + 2 + 12$
:::

:::answer
**22.** The middle table decides who may meet whom.
:::
::::

:::pyq{id="cse-2024-1-cs-25" view="row" title="A join, then B < C" tests="trick-heap,rule-count" depth="quick"}
:::
:::pyq{id="cse-2019-cs-55" view="row" title="Two joins and a difference" tests="trick-heap" depth="quick"}
:::
:::pyq{id="cse-2012-cs-50" view="row" title="A join with “or”" tests="trick-hold-one" depth="quick"}
:::

:::practice{id="nx-dbms-04-03-q01" view="row" title="Heaps in three tables" depth="quick"}
:::
:::practice{id="nx-dbms-04-03-q02" view="row" title="Which statements about ⋈ hold?" depth="quick"}
:::

## Joins on keys only

**Picture it:** Asha rented bicycle 1, and bicycle 2 was repaired by Asha. Somebody keeps only the names: “Asha rented, Asha repaired”, and concludes that she repaired what she had rented. The bicycle number was the tie, and it was thrown away **before** the two lists met.

:::machine{#fig-join-half spec="dbms-04-join-half" depth="quick"}
:::

:::note{#rule-tie title="Rule: keep every column that ties the rows" depth="quick"}
$$\pi_{X}(r \bowtie s) \;\subseteq\; \pi_{X}(r) \bowtie \pi_{X}(s)$$

for a set $X$ of **common** columns. They are equal for sure when $X$ holds **all** common columns, and then both are $\pi_{X}(r) \cap \pi_{X}(s)$.
:::

::::example{#ex-pairs-or-halves level="medium" title="One tuple each" depth="quick"}
$R(P, Q, X)$ holds $(1, a, 5)$ and $S(P, Q, Y)$ holds $(1, b, 7)$. What are $\pi_{P}(R \bowtie S)$ and $\pi_{P}(R) \bowtie \pi_{P}(S)$?


:::step{why="The natural join compares $P$ **and** $Q$, and $a \ne b$."}
$\varnothing$
:::

:::step{why="With $Q$ closed, only 1 and 1 are compared."}
$\{1\}$
:::

:::answer
**Nothing, and $\{1\}$.** Two rows are enough to tell the queries apart.
:::
::::

**Spot it:** four queries on two schemes and “which are equivalent?”. In one of them a $\pi$ stands inside the join and closes a common column.

:::trick{#trick-one-row-each title="One row each, half the key equal" depth="quick"}
Give each table a single row. Let them agree in the kept column and differ in the other common one. A query that still answers has lost the tie.


- **Works when:** the queries differ in **what is compared**.
- **Fails when:** they differ in how often a value may stand. Then you need two rows in one table.
- **Example:** $(1, a)$ and $(1, b)$: only $\pi_{P}(R) \bowtie \pi_{P}(S)$ answers 1.
:::

::::example{#ex-early view="row" level="easy" title="What may be closed before the join?" adds="the join column and the answer must stay" depth="quick"}
$\pi_{name}(passenger \bowtie booking)$, where the tie is $pid$. Which columns can go before the join?


:::step{why="The join compares $pid$."}
Keep it on both sides.
:::

:::step{why="The answer needs $name$."}
Keep it in $passenger$.
:::

:::answer
$\pi_{name}(\pi_{pid, name}(passenger) \bowtie \pi_{pid}(booking))$. The city and the booking number are closed early, and nothing changes.
:::

:::machine{#fig-join-x-early spec="dbms-04-join-x-early" depth="quick"}
:::
::::

::::example{#ex-false-rows view="row" level="medium" title="Cut in two and joined again" adds="more rows can mean less knowledge" depth="quick"}
$R(A, B, C) = \{(1, 5, x), (2, 5, y)\}$. What is $\pi_{A, B}(R) \bowtie \pi_{B, C}(R)$?


:::step{why="The two halves meet at $B$."}
5 meets 5, twice on each side
:::

:::step{why="$2 \cdot 2$"}
4 rows
:::

:::answer
**4 rows, and two of them are false:** $(1, 5, y)$ and $(2, 5, x)$ were never there. The chapter on decomposition asks when this cannot happen.
:::

:::machine{#fig-join-x-false spec="dbms-04-join-x-false" depth="quick"}
:::
::::

::::example{#ex-whole-key view="row" level="gate" title="Both columns kept" adds="with all common columns the join is ∩" depth="quick"}
For $R(P, Q, X)$ and $S(P, Q, Y)$: is $\pi_{P, Q}(R \bowtie S)$ the same as $\pi_{P, Q}(R) \bowtie \pi_{P, Q}(S)$, and is it the same as $\pi_{P, Q}(R) \cap \pi_{P, Q}(S)$?


:::step{why="A pair $(p, q)$ is on the left exactly when both tables have it."}
That is $\cap$.
:::

:::step{why="The two projections have the same columns, so their join is $\cap$ too."}
all three are equal
:::

:::answer
**Yes, always.** Whether $\{P, Q\}$ is a key does not matter.
:::
::::

:::pyq{id="cse-2008-cs-68" view="row" title="Four queries, which are equal?" tests="trick-one-row-each,rule-tie" depth="quick"}
:::

:::practice{id="nx-dbms-04-03-q03" view="row" title="Which columns may be closed?" depth="quick"}
:::

## Moving σ through a join

**Picture it:** the office wants the bookings of passengers from Jaipur. You could pair every passenger with their bookings and throw most of it away. Or you ask “Jaipur?” first and pair two passengers. The answer is the same, the work is not.

:::machine{#fig-join-push spec="dbms-04-join-push" depth="quick"}
:::

:::note{#rule-push title="Rule: σ goes where its columns are" depth="quick"}
$$\sigma_{F}(r \bowtie s) = \sigma_{F}(r) \bowtie s \;\text{ when } F \text{ uses only columns of } r$$

$$\sigma_{F \wedge G}(r \bowtie s) = \sigma_{F}(r) \bowtie \sigma_{G}(s) \;\text{ when } F \text{ belongs to } r,\; G \text{ to } s$$

A test over both tables cannot go down. It becomes the join condition: $\sigma_{F}(r \times s) = r \bowtie_{F} s$.
:::

::::example{#ex-where-to level="medium" title="Send each test to its table" depth="quick"}
$emp(eid, did, pay)$ and $dept(did, city)$. Push the tests of $\sigma_{pay > 50 \wedge city = X \wedge emp.did = dept.did}(emp \times dept)$ as far down as they go.


:::step{why="$pay$ stands only in $emp$."}
$\sigma_{pay > 50}(emp)$
:::

:::step{why="$city$ stands only in $dept$."}
$\sigma_{city = X}(dept)$
:::

:::step{why="The last test needs both."}
It ties the two.
:::

:::answer
$\sigma_{pay > 50}(emp) \bowtie \sigma_{city = X}(dept)$
:::
::::

**Spot it:** “always equal to”, “optimise the expression”, a condition on one attribute around a join.

:::trick{#trick-follow title="Ask where the column lives" depth="quick"}
Underline the columns of the test. If all of them stand in one table, the test belongs to that table, and the other table stays as it was.


- **Works when:** the operator below is $\times$, $\bowtie$ or $\bowtie_{\theta}$.
- **Fails when:** the operator is an **outer** join. There the side matters, as lesson 5 shows.
- **Example:** $\sigma_{A = a}(r \bowtie s)$ with $A$ in $R$: $\sigma_{A = a}(r) \bowtie s$.
:::

:::trick{#trick-common-both title="A common column goes to both sides" depth="quick"}
A test on the join column may be asked on the left, on the right, or on both. After the join the two values are equal anyway.


- **Works when:** the join asks for $=$ in this column.
- **Fails when:** the join asks for $<$. Then the two values differ.
- **Example:** $\sigma_{B = 5}(r \bowtie s) = \sigma_{B = 5}(r) \bowtie \sigma_{B = 5}(s)$
:::

::::example{#ex-both-sides view="row" level="easy" title="Two tests, joined by “and”" adds="each half goes to its own table" depth="quick"}
Push $\sigma_{A = 2 \wedge C = x}(r \bowtie s)$ for $r(A, B)$ and $s(B, C)$.


:::step{why="$A$ lives in $r$."}
$\sigma_{A = 2}(r)$
:::

:::step{why="$C$ lives in $s$."}
$\sigma_{C = x}(s)$
:::

:::answer
$\sigma_{A = 2}(r) \bowtie \sigma_{C = x}(s)$. In the figure 8 rows on the way become 3.
:::

:::machine{#fig-join-x-both spec="dbms-04-join-x-both" depth="quick"}
:::
::::

::::example{#ex-or-stays view="row" level="medium" title="Two tests, joined by “or”" adds="∨ over two tables cannot be split" depth="quick"}
May $\sigma_{A = 1 \vee C = y}(r \bowtie s)$ be written as $\sigma_{A = 1}(r) \bowtie \sigma_{C = y}(s)$?


:::step{why="A pair passes with **one** of the two."}
$(1, 5, x)$ passes because of $A$.
:::

:::step{why="The second form throws out the row with $C = x$ before the join."}
the pair is lost
:::

:::answer
**No.** The second form is the one for $\wedge$. An “or” over two tables stays on top.
:::

:::machine{#fig-join-x-or spec="dbms-04-join-x-or" depth="quick"}
:::
::::

::::example{#ex-wrong-side view="row" level="gate" title="A minus below instead of a join" adds="σ on one side of − is enough" depth="quick"}
$r$ and $s$ have the same columns. Are $\sigma_{F}(r - s)$, $\sigma_{F}(r) - s$ and $\sigma_{F}(r) - \sigma_{F}(s)$ equal?


:::step{why="A row of the answer is in $r$, passes $F$ and is not in $s$."}
This is what the second form says.
:::

:::step{why="Rows of $s$ that fail $F$ could only take away rows that fail $F$."}
Those are gone already.
:::

:::answer
**All three are equal.** But $r - \sigma_{F}(s)$ is not: rows of $r$ that fail $F$ would stay.
:::
::::

:::pyq{id="cse-2001-a-25" view="row" title="σ and one side of a join" tests="trick-follow,rule-push" depth="quick"}
:::

:::practice{id="nx-dbms-04-03-q04" view="row" title="Push three tests" depth="quick"}
:::
:::practice{id="nx-dbms-04-03-q05" view="row" title="Which rewrites are safe?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\times$ pairs everybody. $\bowtie_{\theta}$ keeps the pairs that pass. $\bowtie$ takes the test from the names.
- No common name: the natural join is $\times$.
- Count in heaps: for each common value left × right, then add.
- NULL and lonely rows vanish without a word.
- Close a column before a join only if neither the join nor the answer needs it.
- $\sigma$ goes to the table that has its columns. $\wedge$ splits, $\vee$ over two tables does not.
:::

Next: the same question without any rows given: how large can a join get, and how small?
