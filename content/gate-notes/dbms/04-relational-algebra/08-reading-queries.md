---
id: reading-queries
subject: dbms
chapter: relational-algebra
title: "From algebra to English"
order: 8
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, reading expressions)."
updated: "2026-12-26"
---

An exam prints one long line of signs and four English sentences. All four sound right. Two of them differ in a single word: **some** or **all**. If you translate the line sign by sign, you lose the thread. If you name each piece, the sentence writes itself.

:::why{#why}
- **The problem:** An expression says **how** a table is made. You are asked **what** it means.
- **The obvious way:** Read from left to right and guess from the names of the columns.
- **Where it hurts:** The work starts inside, not on the left. And a minus turns “some” into “none”, which no column name tells you.
- **The idea:** Begin in the innermost bracket, give every result a short name, and read a minus as “those who do not”.
:::

:::terms{#terms}
- **Self-join:** A table joined with a renamed copy of itself. It compares rows of one table with each other.
- **Partner:** A row of the other table for which the join condition is true.
- **Loser:** In a comparison of all with all: a row that finds somebody better.
- **Counterexample:** One case that makes “for all” false.
:::

## Give every piece a name

The expression below looks hard only as long as it is one piece.

$$\pi_{train}\big(fare \bowtie_{amount > amount1} \rho_{b(train1, amount1)}(fare)\big)$$

1. $\rho$: a second copy of the same table. Call it “the others”.
2. $\bowtie$ with $amount > amount1$: a train beside one that is **cheaper**.
3. $\pi_{train}$: the trains that found **at least one** such partner.

So: “trains that cost more than some other”.

:::machine{#fig-read-some spec="dbms-04-read-some" depth="quick"}
:::

The word **some** comes from the $\pi$. It closes the partner, so one partner counts as much as five.

## Read a minus as two sentences

First read the right side. It names the people who are thrown out. Then the left side: it names everybody who was in the race.

:::machine{#fig-read-parts spec="dbms-04-read-parts" depth="quick"}
:::

- Right side: those that cost more than some other.
- Left side: all trains.
- Together: those that cost more than **none**. So no other is cheaper, and they have the lowest price.

:::intuition{#picture title="Keep this picture" depth="quick"}
A knockout tournament. The join is the match, the $\pi$ writes down everybody who lost a match, and the minus sends them home. Whoever is left has never lost. Two players of equal strength can both be left.
:::

:::world{#world}
- **Code review:** Reading somebody’s query is more frequent at work than writing one, and the mistake is nearly always a “some” that should be an “all”.
- **Top of a list:** “Latest order of each customer”, “highest bid of an item”: no other row beats this one.
- **SQL:** The same shape is called an anti-join: `NOT EXISTS`, or a left join that looks for NULL.
:::

## The smallest and the largest

**Picture it:** algebra has no word for “maximum”. But every row can play against all rows of its table. Meet somebody cheaper and you are out. Only the cheapest trains have never lost. Two equal prices do not beat each other.

:::machine{#fig-read-none spec="dbms-04-read-none" depth="quick"}
:::

:::note{#rule-extreme title="Rule: the largest without MAX" depth="quick"}
$$\max: \quad \pi_{a}(r) \;-\; \pi_{r.a}\big(r \bowtie_{r.a < b.a} \rho_{b}(r)\big)$$

Without the minus: everything that is **not** the largest. With $>$ in place of $<$: the smallest.
:::

::::example{#ex-not-min level="medium" title="With and without the minus" depth="quick"}
Four trains cost 540, 540, 1180 and 1490 rupees: 29101, 29102, 29205 and 29417. What does $\pi_{train}(fare \bowtie_{amount > amount1} \rho_{b(train1, amount1)}(fare))$ return?


:::step{why="1180 is more than the two 540, and 1490 is more than all others."}
29205 and 29417 find a partner.
:::

:::step{why="They are the cheapest, and 540 is not greater than 540."}
29101 and 29102 find none.
:::

:::answer
$\{29205, 29417\}$: **every train whose price is not the minimum.** Not the maximum, although $>$ stands there.
:::
::::

**Spot it:** one table joined with its own $\rho$-copy, and the join condition is $<$ or $>$ on one column.

:::trick{#trick-losers title="Who finds a partner?" depth="quick"}
Do not translate the sign. Ask: which row can **never** satisfy the condition? With $a > a1$ it is the smallest. That row is missing, all others are there.


- **Works when:** a table is compared with itself by $<$ or $>$.
- **Fails when:** the sign is $\le$ or $\ge$. Then each row is its own partner, and everybody is in.
- **Example:** $age > age1$: the youngest has no partner. Result: all but the youngest.
:::

:::trick{#trick-three-rows title="Three rows decide between the options" depth="quick"}
Take the values 1, 2, 2 or 1, 2, 3 and work the expression out. Cross out every option that says something else.


- **Works when:** the options talk about “maximum”, “exactly one”, “at least one”.
- **Fails when:** all values are different and an option is about ties. Then use 1, 1, 2.
- **Example:** Ages 20, 30, 40: $\{30, 40\}$. “Older than exactly one other” would give only 30.
:::

::::example{#ex-with-equal view="row" level="easy" title="With ≥ instead of >" adds="each row meets itself in a self-join" depth="quick"}
$emp$ is $\{(e_1, 30), (e_2, 25)\}$. What is $\pi_{a.id}(\rho_{a}(emp) \bowtie_{a.age \ge b.age} \rho_{b}(emp))$?


:::step{why="$30 \ge 30$ and $25 \ge 25$ are true."}
Each row is a partner of its own copy.
:::

:::step{why="One partner is enough for $\pi$."}
Nobody is missing.
:::

:::answer
**All employees.** With “or equal” the expression says nothing.
:::

:::machine{#fig-read-x-self spec="dbms-04-read-x-self" depth="quick"}
:::
::::

::::example{#ex-second view="row" level="medium" title="One step down the stairs" adds="two self-joins count two steps" depth="quick"}
Let $L_1$ be the values that are smaller than some other, and $L_2$ those that are smaller than one that is itself smaller than some other. What is $L_1 - L_2$ for 90, 80, 70?


:::step{why="80 is smaller than 90, and 70 is smaller than both."}
$L_1 = \{80, 70\}$
:::

:::step{why="Only 70 stands at the bottom of a chain of three."}
$L_2 = \{70\}$
:::

:::answer
**80, the second largest value.** Values that stand twice count once, since they do not beat each other.
:::

:::machine{#fig-read-x-second spec="dbms-04-read-x-second" depth="quick"}
:::
::::

::::example{#ex-one-row view="row" level="gate" title="A table with one row" adds="losers need an opponent" depth="quick"}
$r(a)$ has exactly one row. What do $\pi_{r.a}(r \bowtie_{r.a < b.a} \rho_{b}(r))$ and $\pi_{a}(r)$ minus this return?


:::step{why="The only possible partner is the row itself, and $a < a$ is false."}
Nobody loses.
:::

:::step{why="No row passes the join condition."}
The first result is $\varnothing$.
:::

:::answer
$\varnothing$ and the row itself. One row is both the largest and the smallest.
:::
::::

:::pyq{id="cse-2021-1-cs-27" view="row" title="Older than somebody" tests="trick-losers,rule-extreme" depth="quick"}
:::
:::pyq{id="cse-1997-b-76-b-ii" view="row" title="The minus around the losers" tests="rule-extreme" depth="quick"}
:::

:::practice{id="nx-dbms-04-08-q01" view="row" title="Turn the sign round" depth="quick"}
:::
:::practice{id="nx-dbms-04-08-q02" view="row" title="Count the losers" depth="quick"}
:::

## All, some, or none of the others

**Picture it:** now two tables meet: employees and their dependents. An employee is looking for somebody in the family who is as old or older. Whoever finds one is thrown out by the minus. Who is left? Those who are older than **all** of theirs.

:::machine{#fig-read-own spec="dbms-04-read-own" depth="quick"}
:::

:::note{#rule-flip title="Rule: “none that is” means “all are not”" depth="quick"}
$$\pi_{K}(r) - \pi_{K}(r \bowtie_{\theta} s) \;=\; \text{those for whom } \theta \text{ is false with } \textbf{every } \text{row of } s$$

The opposite of $\le$ is $>$, and the opposite of $\ge$ is $<$. Without the minus, it is **some** and the sign stays as it is.
:::

::::example{#ex-boys-girls level="medium" title="Some boy or all boys?" depth="quick"}
Boys have 50 and 70 marks, girls 60 and 80. The expression is: all girls minus the girls who have a boy with $marks_{girl} \le marks_{boy}$. Who is left?


:::step{why="The boy with 70 has as many or more."}
The girl with 60 is thrown out.
:::

:::step{why="Neither 50 nor 70 reaches 80."}
The girl with 80 stays.
:::

:::step{why="No boy has as many marks as she has."}
In words: she has **more than all** boys.
:::

:::answer
The girl with **80**: more marks than all the boys.
:::
::::

**Spot it:** $\pi_{K}(r) - \pi_{K}(\dots)$ with the same $K$ on both sides, and options that differ in “some”, “all”, “his/her”.

:::trick{#trick-turn title="Minus: turn the sign, say “all”" depth="quick"}
Cover the left part. Read the comparison, turn it round and add “all”. Without a minus: leave the sign and say “some”.


- **Works when:** the minus is on the key of the person you look for.
- **Fails when:** somebody has no partners at all. Then “all” is true and the person stays.
- **Example:** $empAge \le depAge$ behind a minus: older than **all** dependents.
:::

:::trick{#trick-own title="Own ones or all of them?" depth="quick"}
Look for an equality that ties the two tables: $empId = eId$. With it, the sentence is about **their own**. Without it, about everybody’s.


- **Works when:** two options are the same except for “his/her”.
- **Fails when:** $\bowtie$ has no condition at all. Then common names do the tying.
- **Example:** $empId = eId \wedge empAge \le depAge$: only the own dependents are compared.
:::

::::example{#ex-drop-minus view="row" level="easy" title="The same line without the minus" adds="the π alone says “some”" depth="quick"}
What does $\pi_{empId}(employee \bowtie_{empId = eId \wedge empAge \le depAge} dependent)$ say?


:::step{why="A partner is an own dependent who is as old or older."}
One such dependent is enough.
:::

:::answer
“Employees who have **some** dependent at least as old as they are.” Here $e_2$ and $e_3$.
:::

:::machine{#fig-read-x-some spec="dbms-04-read-x-some" depth="quick"}
:::
::::

::::example{#ex-girls-missing view="row" level="medium" title="A product, a minus, a π" adds="the inner minus finds pairs that are not there" depth="quick"}
$girls = \{f_1, f_2\}$. $took$ is $\{(c_1, f_1), (c_1, f_2), (c_2, f_1), (c_3, f_2)\}$. What does $\pi_{c}((\pi_{c}(took) \times girls) - took)$ say?


:::step{why="The product has all 6 pairs, and 4 of them are real."}
Missing: $(c_2, f_2)$ and $(c_3, f_1)$.
:::

:::step{why="$\pi_{c}$ closes the girl."}
Courses with at least one missing girl.
:::

:::answer
$\{c_2, c_3\}$: courses that **not all** girls take. It is the inner half of a division.
:::

:::machine{#fig-read-x-girls spec="dbms-04-read-x-girls" depth="quick"}
:::
::::

::::example{#ex-no-partner view="row" level="gate" title="Nobody to compare with" adds="“all” holds when there are no partners" depth="quick"}
An employee without dependents: is the id in $\pi_{empId}(employee) - \pi_{empId}(employee \bowtie_{\theta} dependent)$?


:::step{why="There is no partner for the join."}
The employee is not in the second part.
:::

:::step{why="What is not there cannot be taken away."}
The employee stays.
:::

:::answer
**Yes.** “Older than all of their dependents” is true when there are none. A question that wants to avoid this says “every employee has at least one dependent”.
:::
::::

:::pyq{id="cse-2014-3-cs-30" view="row" title="Older than whom?" tests="trick-turn,trick-own" depth="quick"}
:::
:::pyq{id="cse-2007-cs-59" view="row" title="Courses and female students" tests="ex-girls-missing" depth="quick"}
:::
:::pyq{id="cse-2004-cs-51" view="row" title="Girls against boys" tests="rule-flip,trick-turn" depth="quick"}
:::

In the scan of the last question the comparison sign cannot be read. It is printed here with $\le$, the usual version. With $<$ the girls left would have at least as many marks as every boy, and (D) would still be the closest option.

:::practice{id="nx-dbms-04-08-q03" view="row" title="Say it in English" depth="quick"}
:::
:::practice{id="nx-dbms-04-08-q04" view="row" title="Which sentences are right?" depth="quick"}
:::
:::practice{id="nx-dbms-04-08-q05" view="row" title="A missing pair" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Start in the innermost bracket and give each result a short name.
- $\pi$ behind a join says **some**: one partner is enough.
- A minus says **none**, and “none is” means “all are not”: turn the sign.
- A table against its own copy with $<$: all but the largest. With the minus: the largest.
- $\le$ or $\ge$ in a self-join lets each row be its own partner.
- Equality on the ids makes it “their own”.
- In doubt: three rows, and work it out.
:::

Next: grouping, sorting, and what algebra can never say.
