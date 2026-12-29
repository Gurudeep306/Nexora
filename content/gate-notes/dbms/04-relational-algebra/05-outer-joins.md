---
id: outer-joins
subject: dbms
chapter: relational-algebra
title: "Outer joins"
order: 5
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, outer joins, semijoin and antijoin)."
updated: "2026-12-26"
---

The office prints a list of all passengers with their bookings. Zoya is missing from it. Nobody deleted her: she has booked nothing yet, so the join found no partner and dropped the row. How do you print a list that forgets nobody?

:::why{#why}
- **The problem:** “All passengers, with their bookings if there are any.” The join gives only those who have one.
- **The obvious way:** Make a second query for the passengers without a booking and paste both lists together.
- **Where it hurts:** The two lists have different columns, so $\cup$ refuses. And you must repeat the join only to find out who was left over.
- **The idea:** Let the join itself keep the lonely rows, and write NULL where the partner would stand.
:::

:::terms{#terms}
- **Left outer join $r \mathrel{⟕} s$:** The join, plus every lonely row of $r$.
- **Right outer join $r \mathrel{⟖} s$:** The join, plus every lonely row of $s$.
- **Full outer join $r \mathrel{⟗} s$:** Both.
- **Padded row:** A lonely row with NULL in the columns of the other table.
- **Semijoin $r ⋉ s$, antijoin $r \mathrel{▷} s$:** The rows of $r$ that have a partner, and those that have none. No column of $s$ is added.
:::

## What the join forgot

:::machine{#fig-outer-walk spec="dbms-04-outer-walk" depth="quick"}
:::

- The rows with a partner are the same in both answers. An outer join only **adds**.
- $\mathrel{⟕}$ looks after the left table only. A lonely row on the right would still be lost.
- The sign shows who is safe: the little lines stand on the side of the table that keeps all its rows.

## Five joins, one question

Every join asks each row: “did you find a partner?” They differ in what happens to a **no**.

| Join | Partner found | No partner |
|---|---|---|
| $r \bowtie s$ | the pair | gone |
| $r \mathrel{⟕} s$ | the pair | row of $r$ with NULLs |
| $r \mathrel{⟗} s$ | the pair | rows of both with NULLs |
| $r ⋉ s$ | the row of $r$, once | gone |
| $r \mathrel{▷} s$ | gone | the row of $r$ |

So $r$ falls into two parts: $r = (r ⋉ s) \cup (r \mathrel{▷} s)$.

:::intuition{#picture title="Keep this picture" depth="quick"}
A class photo with name tags. The inner join photographs only pupils whose tag was found. The left outer join photographs **every** pupil, and those without a tag hold up an empty card. That empty card is NULL.
:::

:::world{#world}
- **Reports:** “Sales per shop” must show the shop that sold nothing. That is a left outer join from the shops.
- **Finding gaps:** Customers who never ordered: left outer join, then keep the rows where the order is NULL.
- **Comparing two lists:** A full outer join of the old and the new price list shows at once what is new, what is gone and what is in both.
:::

## Which rows are padded?

**Picture it:** two lists lie side by side, and you draw lines between rows that fit. Whoever has at least one line is finished and will **never** be padded. Then look for the rows without any line. Only these get NULLs.

:::machine{#fig-outer-sides spec="dbms-04-outer-sides" depth="quick"}
:::

:::note{#rule-outer-size title="Rule: the join plus the lonely" depth="quick"}
$$|r \mathrel{⟕} s| = |r \bowtie s| + |r \mathrel{▷} s|$$

$$|r \mathrel{⟗} s| = |r \bowtie s| + |r \mathrel{▷} s| + |s \mathrel{▷} r|$$

So a row of $r$ with $k$ partners gives $\max(1, k)$ rows in $r \mathrel{⟕} s$.
:::

::::example{#ex-pad level="medium" title="The full outer join by hand" depth="quick"}
$R(A, B) = \{(1, 5), (2, 6), (2, 7)\}$ and $S(A, C) = \{(2, 8), (3, 9)\}$. Write $R \mathrel{⟗} S$ with the columns $A, B, C$.


:::step{why="$A = 2$ stands on both sides."}
$(2, 6, 8)$ and $(2, 7, 8)$
:::

:::step{why="$(1, 5)$ is lonely in $R$."}
$(1, 5, \text{NULL})$
:::

:::step{why="$(3, 9)$ is lonely in $S$."}
$(3, \text{NULL}, 9)$
:::

:::answer
**4 rows.** The common column $A$ is never empty here: it takes the value from the side that has one.
:::
::::

**Spot it:** “outer join” and a list of tuples with nulls in them. You must say which of them are in the result.

:::trick{#trick-matched-first title="First the matched, then cross them off" depth="quick"}
Join as usual. Cross off every row that was used, on both sides. What is not crossed off gets padded, on the sides that the sign keeps.


- **Works when:** the join is natural or has any test.
- **Fails when:** you pad a row that has a partner. $(1, 5, \text{null})$ and $(1, 5, 7)$ can never stand together when $(1, 5)$ stands once.
- **Example:** A tuple with NULLs on **both** sides of the common column cannot appear.
:::

::::example{#ex-at-least-once view="row" level="easy" title="Passengers with their bookings" adds="every row on the left gives at least one row" depth="quick"}
Take the passengers 2, 6 and 8. Number 2 has two bookings, 6 has one, 8 has none. How many rows has $passenger \mathrel{⟕} booking$?


:::step{why="2 has 2 partners, 6 has 1."}
$2 + 1$ rows
:::

:::step{why="8 has none and is padded."}
$1$ row
:::

:::answer
**4.** If you now count bookings per passenger, do not count the padded row of 8 as one.
:::

:::machine{#fig-outer-x-count spec="dbms-04-outer-x-count" depth="quick"}
:::
::::

::::example{#ex-null-null view="row" level="medium" title="NULL on both sides" adds="NULLs do not match each other, so both are padded" depth="quick"}
$r(A, B) = \{(1, 5), (2, \text{NULL})\}$ and $s(B, C) = \{(5, x), (\text{NULL}, y)\}$. How many rows has $r \mathrel{⟗} s$?


:::step{why="5 meets 5."}
$(1, 5, x)$
:::

:::step{why="Is NULL equal to NULL?"}
That is not true, so they do not meet.
:::

:::step{why="Both are lonely."}
$(2, \text{NULL}, \text{NULL})$ and $(\text{NULL}, \text{NULL}, y)$
:::

:::answer
**3 rows.** The plain join has only 1.
:::

:::machine{#fig-outer-x-null spec="dbms-04-outer-x-null" depth="quick"}
:::
::::

::::example{#ex-outer-bounds view="row" level="gate" title="Largest and smallest outer joins" adds="bounds as in the last lesson, but never below the kept table" depth="quick"}
$r(A, B)$ has 10 rows, $s(B, C)$ has 6. What are the bounds for $|r \mathrel{⟕} s|$ and for $|r \mathrel{⟗} s|$?


:::step{why="Every row of $r$ is there at least once."}
$|r \mathrel{⟕} s| \ge 10$, and 10 is reached when nobody matches
:::

:::step{why="All values equal."}
60 for both
:::

:::step{why="For the full join, let the 6 rows of $s$ meet 6 rows of $r$, one each."}
$6 + 4 = 10$
:::

:::answer
**10 to 60, both times.** With no match at all the full join has $10 + 6 = 16$, which is not the smallest.
:::
::::

:::pyq{id="cse-2015-2-cs-32" view="row" title="Which tuples are in the full outer join?" tests="trick-matched-first" depth="quick"}
:::

:::practice{id="nx-dbms-04-05-q01" view="row" title="Sizes of four joins" depth="quick"}
:::
:::practice{id="nx-dbms-04-05-q02" view="row" title="What holds for semijoin and antijoin?" depth="quick"}
:::

## When is it the same as a plain join?

**Picture it:** you print all pupils, and those without a tag hold up an empty card. Now somebody says: “only pupils whose tag begins with K”. The empty cards do not begin with K. They leave, and keeping them was for nothing.

:::machine{#fig-outer-filter spec="dbms-04-outer-filter" depth="quick"}
:::

:::note{#rule-filter title="Rule: where the test stands" depth="quick"}
$$\sigma_{F}(r \mathrel{⟕} s) = \sigma_{F}(r) \mathrel{⟕} s \;\text{ when } F \text{ is on } r$$

$$\sigma_{G}(r \mathrel{⟕} s) = r \bowtie \sigma_{G}(s) \;\text{ when } G \text{ compares columns of } s \text{ only}$$

$$r \mathrel{⟕} s = r \bowtie s \;\text{ when every row of } r \text{ has a partner}$$

The first is about the kept side: harmless. In the second, NULL fails the comparison, so the outer join becomes a plain one.
:::

::::example{#ex-three-places level="medium" title="Same rows or not?" depth="quick"}
$r(A, B) = \{(1, 3), (2, 7), (3, 4)\}$ and $s(B, C) = \{(3, x), (7, y), (9, z)\}$. How many rows have $r \mathrel{⟕} \sigma_{C = x}(s)$ and $\sigma_{C = x}(r \mathrel{⟕} s)$?


:::step{why="Test before: only $(3, x)$ is left in $s$, and $\mathrel{⟕}$ keeps all of $r$."}
3 rows, two of them padded
:::

:::step{why="Test after: $(1, 3, x)$ passes, $(2, 7, y)$ fails, $(3, 4, \text{NULL})$ fails."}
1 row
:::

:::answer
**3 and 1.** A test on the right table must not move through $\mathrel{⟕}$.
:::
::::

**Spot it:** “which is NOT equivalent”, with $\bowtie$, LOJ and one $\sigma$ at different places. Often a foreign key is given, and it is there for a reason.

:::trick{#trick-orphan title="Take one row that fails the test" depth="quick"}
Imagine one row of $r$ whose partner fails the test, and follow it through each option. Does it leave, or does it come out with NULLs?


- **Works when:** a test stands somewhere on the right side.
- **Fails when:** the test is on the **join column** and is asked after the join. There the kept row has its own value, not NULL.
- **Example:** $r = \{(1, 7)\}$, test $B < 5$: $r \mathrel{⟕} \sigma_{B < 5}(s)$ returns $(1, 7, \text{NULL})$, all the others nothing.
:::

:::trick{#trick-nobody-lonely title="No lonely row, no difference" depth="quick"}
Ask who could be lonely. If a foreign key without NULLs promises a partner to each row of $r$, write $\bowtie$ for $\mathrel{⟕}$.


- **Works when:** the join runs along the foreign key, and $s$ was not filtered before.
- **Fails when:** $s$ was filtered first. Then the promised partner may be gone.
- **Example:** $r.B$ refers to $s.B$: $r \mathrel{⟕} s = r \bowtie s$, but $r \mathrel{⟕} \sigma(s) \ne r \bowtie \sigma(s)$.
:::

::::example{#ex-with-key view="row" level="easy" title="A foreign key makes them equal" adds="the promise of a partner removes the padding" depth="quick"}
$r.B$ is a foreign key to $s.B$, without NULLs. Is $r \mathrel{⟕} s = r \bowtie s$? And is $r \mathrel{⟖} s = r \bowtie s$?


:::step{why="Who can be lonely in $r$?"}
nobody
:::

:::step{why="Who can be lonely in $s$?"}
a row of $s$ that nobody refers to
:::

:::answer
**The first yes, the second no.** In the figure 9 is never referred to.
:::

:::machine{#fig-outer-x-fk spec="dbms-04-outer-x-fk" depth="quick"}
:::
::::

::::example{#ex-gaps view="row" level="medium" title="Who has taken nothing?" adds="asking for the NULL gives the antijoin" depth="quick"}
Write “names of passengers without any booking” with an outer join.


:::step{why="Keep all passengers."}
$passenger \mathrel{⟕} booking$
:::

:::step{why="Lonely passengers have an empty booking number."}
$\sigma_{pnr \text{ is NULL}}$
:::

:::step{why="Only the names."}
$\pi_{name}$
:::

:::answer
$\pi_{name}(\sigma_{pnr \text{ is NULL}}(passenger \mathrel{⟕} booking))$: Zoya. It is $\pi_{name}(passenger \mathrel{▷} booking)$. Test a key column of $booking$, which is never NULL by itself.
:::

:::machine{#fig-outer-x-lonely spec="dbms-04-outer-x-lonely" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="gate" title="A plain join after an outer one" adds="a later join can throw the padded rows out" depth="quick"}
$r(A, B)$, $s(B, C)$ and $t(C, D)$ hold no NULLs. Is $(r \mathrel{⟕} s) \bowtie t$ the same as $(r \bowtie s) \bowtie t$?


:::step{why="A padded row has $C = \text{NULL}$."}
It cannot meet any row of $t$.
:::

:::step{why="The other rows are those of $r \bowtie s$."}
no difference
:::

:::answer
**Yes, always.** To keep the lonely rows of $r$ the second join must be $\mathrel{⟕}$ too.
:::
::::

::::example{#ex-left-test view="row" level="gate" title="The test is on the kept table" adds="on the left, σ may go inside" depth="quick"}
Is $\sigma_{A = 1}(r \mathrel{⟕} s)$ equal to $\sigma_{A = 1}(r) \mathrel{⟕} s$? And to $r \mathrel{⟕}_{r.B = s.B \wedge r.A = 1} s$?


:::step{why="$A$ is never padded."}
Whether a row passes does not depend on its partner: the first two are equal.
:::

:::step{why="Inside the join condition, a row with $A = 2$ finds no partner."}
It stays, with NULLs.
:::

:::answer
**Yes, and no.** In the condition of an outer join a test never removes a row of the kept table.
:::
::::

:::pyq{id="cse-2018-cs-41" view="row" title="Four ways to write a filtered join" tests="trick-orphan,trick-nobody-lonely" depth="quick"}
:::

:::practice{id="nx-dbms-04-05-q03" view="row" title="One option keeps too much" depth="quick"}
:::
:::practice{id="nx-dbms-04-05-q04" view="row" title="Count after a test" depth="quick"}
:::
:::practice{id="nx-dbms-04-05-q05" view="row" title="Which laws survive?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\mathrel{⟕}$ keeps the left table, $\mathrel{⟖}$ the right one, $\mathrel{⟗}$ both. Missing places are NULL.
- Pad only rows without **any** partner.
- $|r \mathrel{⟕} s|$ is the join plus the lonely rows of $r$.
- A test on the kept table may move inside. A test on the other table, asked afterwards, turns $\mathrel{⟕}$ into $\bowtie$.
- With a foreign key and no filter on $s$, $\mathrel{⟕}$ and $\bowtie$ are equal.
- $⋉$: has a partner. $\mathrel{▷}$: has none.
:::

Next: a question that no join answers directly, “who has them **all**?”
