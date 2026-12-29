---
id: join-sizes
subject: dbms
chapter: relational-algebra
title: "How large can a join be?"
order: 4
prerequisites: []
pyq_topics: [db/normalization, db/ra]
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, sizes of joins)."
updated: "2026-12-26"
---

A colleague joins 200 bookings with 100 passengers and asks you whether the screen will be enough. You cannot see a single row. Can you say anything at all? Yes: a lower and an upper bound, and with one more fact, the key, even the exact number.

:::why{#why}
- **The problem:** You know how many rows go into a join, and want to know how many come out.
- **The obvious way:** Run it and count.
- **Where it hurts:** The database has to choose a plan **before** it runs anything, and in an exam there are no rows to count.
- **The idea:** Do not ask what the rows are, ask what they **could** be. The most and the fewest partners of one row give the bounds, and keys say how many partners a row can have.
:::

:::terms{#terms}
- **Upper bound:** No contents give more rows than this.
- **Tight:** Some contents really reach the bound. A question for the maximum wants the tight one.
- **Key of $R$:** Columns whose values never repeat in $R$.
- **Foreign key:** A column of $S$ whose values must all stand in the key of $R$.
:::

## Same sizes, other values

$R$ has two rows and $S$ has three. Watch the join while only the values change.

:::machine{#fig-size-same spec="dbms-04-size-same" depth="quick"}
:::

- The numbers of rows alone do not decide the size. They only say what is **possible**.
- Fewest: no value stands on both sides. The join is empty.
- Most: every row meets every row. More than all pairs there cannot be.

## One key changes everything

Think of one row of $S$ and ask how many partners it can have in $R$. That single number decides.

1. **Nothing is known:** between 0 and all $|R|$ rows.
2. **The common column is a key of $R$:** 0 or 1, because no value stands twice.
3. **It is a key of $R$ and a foreign key in $S$:** exactly 1, because the value must be there.

Then add up over the rows of $S$. So a key at one side caps the join at the size of the **other** side.

:::intuition{#picture title="Keep this picture" depth="quick"}
A cloakroom. Every hook has its own number, so a ticket fits at most one hook: a key. If no ticket is wrong, each finds exactly one: a foreign key.

How many coats are handed out? As many as there are **tickets**, not hooks.
:::

:::world{#world}
- **The query planner:** Every database estimates join sizes from row counts, keys and the number of different values. A bad estimate is a common reason for a slow query.
- **A report that is too large:** The sum of all orders is suddenly three times too high. Somebody joined a table with three rows per customer, and each order was counted three times.
- **A quick test:** Join along a foreign key and count. If the number is not that of the referencing table, some keys are empty or wrong.
:::

## Maximum and minimum

**Picture it:** draw a grid with the rows of $R$ down the side and those of $S$ along the top. Each cell is a pair, and it lights when the values agree. The join is the number of lights. How many can be lit?

:::machine{#fig-size-free spec="dbms-04-size-free" depth="quick"}
:::

:::note{#rule-bounds title="Rule: nothing is known" depth="quick"}
$$0 \;\le\; |R \bowtie S| \;\le\; m \cdot n \qquad (|R| = m,\; |S| = n)$$

Both ends are reached. Without a common column the join is $R \times S$, and its size is always exactly $m \cdot n$.
:::

::::example{#ex-three-four level="easy" title="Three rows and four rows" depth="quick"}
$R(A, B)$ has 3 rows and $S(B, C)$ has 4. Neither table has a key on $B$. What are the largest and smallest sizes of $R \bowtie S$?


:::step{why="Give every row the same $B$."}
All $3 \cdot 4 = 12$ pairs match.
:::

:::step{why="Give the two tables different values."}
No pair matches.
:::

:::answer
**12 and 0.** The rows may agree in $B$ because $A$ and $C$ keep them apart.
:::
::::

**Spot it:** only the numbers of tuples are given, no rows and no keys, and the words “maximum”, “minimum” or “at most”.

:::trick{#trick-push-ends title="Push the values to both ends" depth="quick"}
Set all common values equal: that is the most. Set them all different: that is the fewest. Then check that both settings are **allowed**.


- **Works when:** nothing forbids equal values in the common column.
- **Fails when:** a key, a foreign key or a number of different values is given. Then one of the settings breaks a rule.
- **Example:** $m$ and $n$ tuples: $mn$ and 0, never $m + n$.
:::

::::example{#ex-no-common view="row" level="easy" title="No common column" adds="the minimum is not 0" depth="quick"}
$r(A)$ has 2 rows and $s(B)$ has 3. What are the largest and smallest sizes of $r \bowtie s$?


:::step{why="$A$ and $B$ are different names."}
Nothing is compared.
:::

:::step{why="The natural join is then the product."}
always all pairs
:::

:::answer
**6 and 6.** That the values 1 and 2 stand on both sides plays no role.
:::

:::machine{#fig-size-x-none spec="dbms-04-size-x-none" depth="quick"}
:::
::::

::::example{#ex-big-heap view="row" level="medium" title="Two different values" adds="the number of different values caps the heaps" depth="quick"}
$R(A, B)$ has 3 rows with exactly 2 different values of $B$. $S(B, C)$ has 2 rows. What is the largest $|R \bowtie S|$?


:::step{why="The largest heap in $R$: one value needs a row for itself."}
$3 - 1 = 2$ rows
:::

:::step{why="Put all rows of $S$ on this heap."}
$2 \cdot 2$
:::

:::answer
**4**, and not $3 \cdot 2 = 6$.
:::

:::machine{#fig-size-x-heap spec="dbms-04-size-x-heap" depth="quick"}
:::
::::

::::example{#ex-same-scheme view="row" level="gate" title="The same columns on both sides" adds="a set is a key for itself" depth="quick"}
$R(A, B)$ has 30 tuples and $S(A, B)$ has 20. What is the largest size of $R \bowtie S$?


:::step{why="Both columns are common, so the join is $R \cap S$."}
A tuple meets only its twin.
:::

:::step{why="No tuple stands twice in a set."}
at most 1 partner each
:::

:::answer
**20**, not 600. “No key was given” is not the same as “there is no key”: all columns together always are one.
:::
::::

:::pyq{id="cse-1999-a-18" view="row" title="Largest and smallest join" tests="trick-push-ends,rule-bounds" depth="quick"}
:::

:::practice{id="nx-dbms-04-04-q01" view="row" title="Heaps with a given number of values" depth="quick"}
:::

## With a key or a foreign key

**Picture it:** now $R$ is the list of passengers, each number once. $S$ is a pile of bookings with a passenger number on each. However long the list is, you can never match more pairs than there are **bookings**.

:::machine{#fig-size-key spec="dbms-04-size-key" depth="quick"}
:::

If the bookings can only carry numbers from the list, not one stays over.

:::machine{#fig-size-foreign spec="dbms-04-size-foreign" depth="quick"}
:::

:::note{#rule-key-bound title="Rule: a key on one side caps at the other" depth="quick"}
$$\text{common columns contain a key of } R: \quad |R \bowtie S| \le |S|$$

$$\text{and } S \text{ refers to this key, no NULLs:} \quad |R \bowtie S| = |S|$$

With a key on both sides the join has at most $\min(|R|, |S|)$ rows.
:::

::::example{#ex-hidden level="medium" title="Is it a key? Look at the dependencies" depth="quick"}
$R(A, B, C)$ has 500 tuples and the dependencies $B \to C$ and $C \to A$. $S(B, D)$ has 80 tuples. What is the largest $|R \bowtie S|$?


:::step{why="The common column is $B$. What does it determine?"}
$B \to C \to A$, so $B$ gives all of $R$: a key.
:::

:::step{why="Each tuple of $S$ has at most one partner."}
at most 80
:::

:::step{why="Let the 80 tuples of $S$ use values that stand in $R$."}
80 is reached.
:::

:::answer
**80.** The dependencies were the only place where the key was mentioned.
:::
::::

**Spot it:** numbers of tuples plus a key, underlined attributes, functional dependencies or a foreign key. The trap answers are $m \cdot n$ and the size of the wrong table.

:::trick{#trick-partners title="How many partners has one row?" depth="quick"}
Take one row of $S$: are the common columns a key of $R$? Then it has at most 1 partner, and the join at most $|S|$ rows. Ask from both sides, take the smaller bound.


- **Works when:** the common columns contain the **whole** key.
- **Fails when:** the common column is only a part of the key. $rollno$ alone is no key of $Enroll$.
- **Example:** $r_1(\underline{P}, Q, R)$, $r_2(\underline{R}, S, T)$: at most $|r_1|$ rows.
:::

:::trick{#trick-minimum title="0, unless somebody promises a partner" depth="quick"}
The minimum is 0. Only a foreign key without NULLs lifts it, and then to the size of the table that **holds** it.


- **Works when:** the join uses exactly the foreign key columns.
- **Fails when:** the foreign key may be NULL. Such rows find no partner.
- **Example:** $Enroll.rollno$ refers to $Student$: 8 rows in $Enroll$, exactly 8 in the join.
:::

::::example{#ex-papers view="row" level="easy" title="Along a foreign key" adds="the size is exact, not only bounded" depth="quick"}
Take 4 rows of $booking(\underline{pnr}, pid)$ and 4 of $passenger(\underline{pid}, name)$. $booking.pid$ refers to $passenger$. How many rows has $booking \bowtie passenger$?


:::step{why="$pid$ is the key of $passenger$."}
at most one partner for each booking
:::

:::step{why="The foreign key promises that it is there."}
exactly one
:::

:::answer
**4**, one for each **booking**. Zoya booked nothing and Asha twice, and neither changes the count.
:::

:::machine{#fig-size-x-fk spec="dbms-04-size-x-fk" depth="quick"}
:::
::::

::::example{#ex-both-keys view="row" level="medium" title="A key on both sides" adds="both caps hold at once" depth="quick"}
$p(\underline{K}, A)$ has 3 rows and $q(\underline{K}, B)$ has 2. What are the bounds for $p \bowtie q$?


:::step{why="$K$ is a key of $p$."}
at most $|q| = 2$
:::

:::step{why="$K$ is a key of $q$."}
at most $|p| = 3$
:::

:::step{why="Nobody promises a partner."}
at least 0
:::

:::answer
**From 0 to 2**, which is $\min(3, 2)$.
:::

:::machine{#fig-size-x-both spec="dbms-04-size-x-both" depth="quick"}
:::
::::

::::example{#ex-star view="row" level="gate" title="Two foreign keys in one table" adds="each further join along a key keeps the size" depth="quick"}
$Enroll(\underline{roll, cid}, marks)$ has 600 rows, $Student(\underline{roll}, name)$ has 200 and $Course(\underline{cid}, title)$ has 20. Both parts of the key of $Enroll$ are foreign keys. How many rows has $Student \bowtie Enroll \bowtie Course$?


:::step{why="$Enroll \bowtie Student$ along a foreign key."}
600
:::

:::step{why="$cid$ still refers to $Course$."}
each of the 600 finds one course
:::

:::answer
**600.** But $Student \bowtie Course$ first has no common column: $200 \cdot 20 = 4000$ rows on the way to the same answer.
:::
::::

::::example{#ex-extra-column view="row" level="gate" title="One common name too many" adds="a second common column can take partners away" depth="quick"}
$Emp(\underline{eid}, name, did)$ has 50 rows, $Dept(\underline{did}, name)$ has 5, and $Emp.did$ refers to $Dept$. How many rows has the natural join $Emp \bowtie Dept$?


:::step{why="The common columns are $did$ **and** $name$."}
The employee must be called like the department.
:::

:::step{why="$did$ is still a key of $Dept$."}
at most 50
:::

:::step{why="The foreign key says nothing about $name$."}
the minimum falls to 0
:::

:::answer
**Between 0 and 50**, usually 0. With $\rho$ for one of the two names it is exactly 50.
:::
::::

:::note{#note-four title="GATE CSE 2004: what the question assumes" depth="quick"}
The 2004 question does not write down that $Enroll.rollno$ refers to $Student$. Without it the minimum would be 0, and no option has that. So the foreign key is meant.
:::

:::pyq{id="cse-2010-cs-43" view="row" title="The key is hidden in the dependencies" tests="trick-partners,ex-hidden" depth="quick"}
:::
:::pyq{id="it-2006-cs-14" view="row" title="Two primary keys, one common column" tests="trick-partners" depth="quick"}
:::
:::pyq{id="cse-2004-cs-14" view="row" title="Students and their courses" tests="trick-minimum,trick-partners" depth="quick"}
:::

:::practice{id="nx-dbms-04-04-q02" view="row" title="Bounds from dependencies" depth="quick"}
:::
:::practice{id="nx-dbms-04-04-q03" view="row" title="Which sizes are certain?" depth="quick"}
:::
:::practice{id="nx-dbms-04-04-q04" view="row" title="A key with two columns" depth="quick"}
:::
:::practice{id="nx-dbms-04-04-q05" view="row" title="Some foreign keys are empty" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Nothing known: from 0 to $m \cdot n$, and both can happen.
- No common column: always exactly $m \cdot n$.
- Ask how many partners **one** row can have, then add up.
- Common columns contain a key of $R$: at most $|S|$.
- A foreign key from $S$ to $R$ without NULLs: exactly $|S|$.
- Keys may hide in functional dependencies. All columns of a set are always a key.
:::

Next: a join that forgets nobody.
