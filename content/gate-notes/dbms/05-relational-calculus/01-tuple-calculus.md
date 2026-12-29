---
id: tuple-calculus
subject: dbms
chapter: relational-calculus
title: "Tuple relational calculus"
order: 1
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch05_lessons.py, ch05_tricks.py and ch05_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch05_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational calculus, tuple calculus)."
updated: "2026-12-26"
---

With algebra you wrote a recipe: first select, then join, then project. A railway clerk is asked in another way: “the names of all passengers who have a booking on train 29205”. You describe **who** is in the answer, and the clerk finds the way. Calculus is this sentence, written so precisely that a machine can check it.

:::why{#why}
- **The problem:** A recipe fixes the order of the steps, although the question has no order.
- **The obvious way:** Ask in plain words, and let the machine choose the steps.
- **Where it hurts:** Plain words are vague. “With a booking” could be one booking or several, any train or this one.
- **The idea:** Take a variable that stands for one row, and write a formula that is true for exactly the rows you want.
:::

:::terms{#terms}
- **Tuple variable:** A name for one row of a table. $p.name$ is its value in the column $name$.
- **Formula:** A sentence about the variables that is true or false.
- **$\exists$:** “There is at least one.”
- **$\forall$:** “For every one.” The next lesson belongs to it.
- **Free, bound:** A variable with $\exists$ or $\forall$ is bound. The one in front of the bar is free.
:::

## Describe the answer

$$\{\, p.name \mid p \in passenger \wedge p.city = Delhi \,\}$$

Read it aloud: “the names of $p$, **such that** $p$ is a passenger and lives in Delhi”.

:::machine{#fig-tup-walk spec="dbms-05-tup-walk" depth="quick"}
:::

- **In front of the bar** stands what is shown. It is the $\pi$ of algebra.
- **Behind the bar** stands the test. It is asked once for each row.
- The answer is a **set**: Delhi comes once, although three passengers live there.

## Free or bound?

A helper variable must be introduced by $\exists$ or $\forall$, and it lives only inside the brackets behind it.

- $p$ in front of the bar is free: each of its rows may become an answer.
- $b$ in $\exists b \in booking\ (\dots)$ is bound: it helps to decide and never leaves the brackets.
- So nothing of $b$ can stand in front of the bar. If you want to show the train, $b$ must be free as well.

Write your own query, and watch it being decided row by row.

:::machine{#fig-tup-lab spec="dbms-05-tup-lab" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A ticket inspector with a list of passengers. For each name the inspector looks through the bookings until one fits: that is $\exists$. One ticket is enough, and nobody counts the others.
:::

:::world{#world}
- **SQL:** `EXISTS` is this $\exists$, and an alias such as `passenger p` is a tuple variable. SQL grew out of tuple calculus.
- **Programs:** “any” over a list, in Python or JavaScript, looks for a witness.
- **Optimiser:** Because you only describe the answer, the database is free to choose the fastest way.
:::

## What does the query return?

**Picture it:** you look for passengers on train 29205. For Asha you search the bookings and find one: a witness. For Zoya there is none. Now leave out the words “their own”. Suddenly any booking of anybody on that train is a witness for everyone.

:::machine{#fig-tup-witness spec="dbms-05-tup-witness" depth="quick"}
:::

:::note{#rule-read title="Rule: three questions for a formula" depth="quick"}
1. Which table does each variable walk over? Only columns of that table may be used.
2. Where is the **tie** between the variables, such as $b.pid = p.pid$?
3. Which tests are left?

$$\{\, p.c \mid p \in r \wedge \exists b \in s\,(b.k = p.k \wedge P(b)) \,\} = \pi_{c}(r \bowtie \sigma_{P}(s))$$
:::

::::example{#ex-no-tie level="medium" title="The tie is missing" depth="quick"}
What does $\{\, p.name \mid p \in passenger \wedge \exists b \in booking\,(b.train\_no = 29205) \,\}$ return for the tables of the figure?


:::step{why="Inside the brackets nothing is said about $p$."}
The test is the same for all five passengers.
:::

:::step{why="Asha’s booking on 29205 makes it true."}
It is true for each $p$.
:::

:::answer
**Every name**: four, since two passengers are called Ravi Kumar. With no booking on 29205 it would be nobody. All or nothing is the mark of a missing tie.
:::
::::

**Spot it:** four options that differ in the ranges ($p \in teams$ or $p \in players$) and in one equality.

:::trick{#trick-ranges-first title="Ranges, tie, test" depth="quick"}
First cross out options where a variable is asked for a column that its table does not have. Then cross out those without the tie.


- **Works when:** the options look nearly the same.
- **Fails when:** two tables share a column name. Then the range does not show in the columns, and you have to read the sentence.
- **Example:** $p.pname$ with $p \in teams$: a team has no $pname$. Out.
:::

:::trick{#trick-and-or title="∧ is ∩, ∨ is ∪" depth="quick"}
For tests on **one** row variable: $\wedge$ is the intersection of two selections, $\vee$ the union, $\neg$ the difference.


- **Works when:** the formula is $t \in r$ and tests on $t$.
- **Fails when:** there is a second variable. Then $\exists$ becomes a join or a projection.
- **Example:** $A = 10 \wedge B = 20$: $\sigma_{A=10}(r) \cap \sigma_{B=20}(r)$
:::

::::example{#ex-both-tests view="row" level="easy" title="And, or" adds="one row must pass both" depth="quick"}
$r(A, B) = \{(10, 5), (10, 20), (7, 20)\}$. What do $A = 10 \wedge B = 20$ and $A = 10 \vee B = 20$ return?


:::step{why="Only $(10, 20)$ passes both tests."}
$\wedge$ keeps one row.
:::

:::step{why="Each row passes at least one test."}
$\vee$ keeps all three.
:::

:::answer
$\{(10, 20)\}$ and all of $r$.
:::

:::machine{#fig-tup-x-both spec="dbms-05-tup-x-both" depth="quick"}
:::
::::

::::example{#ex-nobody view="row" level="medium" title="No booking at all" adds="¬∃ looks for a witness and hopes for none" depth="quick"}
Asha has bookings on 29101 and 29205, Ravi on 29101, Zoya has none. Who is in $\{\, p.name \mid p \in passenger \wedge \neg\exists b \in booking\,(b.pid = p.pid) \,\}$?


:::step{why="Asha and Ravi have a row in $booking$."}
Each has a witness and goes.
:::

:::step{why="No row has Zoya’s $pid$."}
Zoya stays.
:::

:::answer
**Zoya.** $\neg\exists$ is the minus of algebra, or ▷.
:::

:::machine{#fig-tup-x-none spec="dbms-05-tup-x-none" depth="quick"}
:::
::::

::::example{#ex-free-two view="row" level="gate" title="Two free variables" adds="without a tie between them you get a product" depth="quick"}
How many tuples has $\{\, p.name, b.train\_no \mid p \in passenger \wedge b \in booking \,\}$ with 4 different names and 5 different trains?


:::step{why="Both variables are free and nothing ties them."}
Every passenger meets every booking.
:::

:::step{why="The answer is a set of pairs (name, train)."}
$4 \cdot 5 = 20$
:::

:::answer
**20.** With $b.pid = p.pid$ it would be the join.
:::
::::

:::pyq{id="cse-2025-1-cs-29" view="row" title="Players of the team MI" tests="trick-ranges-first,rule-read" depth="quick"}
:::
:::pyq{id="cse-1999-a-19" view="row" title="From calculus to algebra" tests="trick-and-or" depth="quick"}
:::

:::practice{id="nx-dbms-05-01-q01" view="row" title="Which passengers come out?" depth="quick"}
:::
:::practice{id="nx-dbms-05-01-q02" view="row" title="Read four formulas" depth="quick"}
:::

## The same question in four languages

**Picture it:** four people ask for the names of passengers with a confirmed seat on train 29101. One gives a recipe, one describes a row, one gives every column a letter, one writes SQL. All four must say the same four things.

:::machine{#fig-tup-four spec="dbms-05-tup-four" depth="quick"}
:::

:::note{#rule-parts title="Rule: four parts to look for" depth="quick"}
1. **Shown:** $\pi$, in front of the bar, SELECT DISTINCT.
2. **Tables:** the names in the expression, the ranges behind $\in$, FROM.
3. **Tie:** $\bowtie$, an equality between two variables, a letter that stands twice, a condition in WHERE.
4. **Test:** $\sigma$, comparisons, the rest of WHERE.
:::

::::example{#ex-which-same level="medium" title="Two of three" depth="quick"}
Wanted: names of passengers on a waiting list (status WL). (1) $\pi_{name}(passenger \bowtie \sigma_{status = WL}(booking))$. (2) $\{ p.name \mid p \in passenger \wedge \exists b \in booking\,(b.status = WL) \}$. (3) `SELECT DISTINCT name FROM passenger p, booking b WHERE p.pid = b.pid AND status = 'WL'`. Which are right?


:::step{why="(1) ties the tables by $pid$, the only common name."}
(1) is right.
:::

:::step{why="(2) has no equality between $b$ and $p$."}
(2) returns everybody or nobody.
:::

:::step{why="(3) has both the tie and the test."}
(3) is right.
:::

:::answer
**(1) and (3).**
:::
::::

**Spot it:** “which of the following queries are equivalent to this query in English?”, with a mixture of SQL, algebra and calculus.

:::trick{#trick-checklist title="Tick the four parts" depth="quick"}
Write shown, tables, tie, test beside each query and tick them. Do not translate one query into another.


- **Works when:** the queries only ask “there is”.
- **Fails when:** a query has $\forall$, $\neg$ or a set operation. Then try three small rows.
- **Example:** A query without a tie fails at once, in any language.
:::

:::trick{#trick-distinct title="Look for DISTINCT" depth="quick"}
Algebra and calculus return sets. SQL keeps copies unless DISTINCT is there.


- **Works when:** the question says “distinct names”, or asks for the number of rows.
- **Fails when:** the shown column is a key and each row comes once. Then DISTINCT changes nothing.
- **Example:** Two passengers called Ravi Kumar: 2 rows in SQL, 1 in calculus.
:::

::::example{#ex-to-calculus view="row" level="easy" title="σ and π in calculus" adds="the test goes behind the bar" depth="quick"}
Write $\pi_{A}(\sigma_{B = 5}(r))$ in tuple calculus.


:::step{why="$\sigma$ is a test on the row $t$."}
$t \in r \wedge t.B = 5$
:::

:::step{why="$\pi$ shows one column."}
$t.A$ stands in front of the bar.
:::

:::answer
$\{\, t.A \mid t \in r \wedge t.B = 5 \,\}$
:::

:::machine{#fig-tup-x-select spec="dbms-05-tup-x-select" depth="quick"}
:::
::::

::::example{#ex-minus view="row" level="medium" title="The minus" adds="¬ needs a table in front of it" depth="quick"}
Write $r - s$ in tuple calculus. Both have the columns $A, B$.


:::step{why="The row must come from somewhere."}
$t \in r$
:::

:::step{why="And it must not be in the second table."}
$\neg(t \in s)$
:::

:::answer
$\{\, t \mid t \in r \wedge \neg(t \in s) \,\}$. Without $t \in r$, everything in the world that is not in $s$ would be asked for.
:::

:::machine{#fig-tup-x-minus spec="dbms-05-tup-x-minus" depth="quick"}
:::
::::

::::example{#ex-self view="row" level="gate" title="Two variables, one table" adds="a tuple variable replaces the renaming ρ" depth="quick"}
$emp(id, sal)$. Which algebra expression is $\{\, x.id \mid x \in emp \wedge \exists y \in emp\,(y.sal > x.sal) \,\}$?


:::step{why="$x$ and $y$ are two rows of the same table."}
A self-join with a copy $\rho_{b}(emp)$.
:::

:::step{why="The tie is a comparison."}
$emp \bowtie_{emp.sal < b.sal} \rho_{b}(emp)$
:::

:::answer
$\pi_{emp.id}(emp \bowtie_{emp.sal < b.sal} \rho_{b}(emp))$: everybody except those with the highest salary.
:::
::::

:::pyq{id="cse-2013-cs-35" view="row" title="Four ways to ask for names" tests="trick-checklist,rule-parts" depth="quick"}
:::

:::practice{id="nx-dbms-05-01-q03" view="row" title="Which one is different?" depth="quick"}
:::
:::practice{id="nx-dbms-05-01-q04" view="row" title="Copies or not" depth="quick"}
:::
:::practice{id="nx-dbms-05-01-q05" view="row" title="Count the answers" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- $\{\, \text{shown} \mid \text{formula} \,\}$: the rows for which the formula is true.
- A free variable gives candidates. A bound one only helps to decide.
- $\exists$ asks for one witness. $\neg\exists$ asks for none.
- Without a tie, all come in or nobody does.
- Every column must belong to the table of its variable.
- Shown, tables, tie, test: the four parts in every language.
:::

Next: “for every”, and why it is a question about counterexamples.
