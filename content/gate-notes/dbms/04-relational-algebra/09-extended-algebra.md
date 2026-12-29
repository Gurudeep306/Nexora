---
id: extended-algebra
subject: dbms
chapter: relational-algebra
title: "Grouping, and what algebra cannot say"
order: 9
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every result, count and equivalence is worked out from the definitions by _checks/dbms/ch04_lessons.py, ch04_tricks.py and ch04_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch04_tricks.py."
  - "The definitions checked against Silberschatz, Korth and Sudarshan, Database System Concepts, and Elmasri and Navathe, Fundamentals of Database Systems (relational algebra, extended operators)."
updated: "2026-12-26"
---

“How much came in by UPI, by card and in cash?” You have $\sigma, \pi, \bowtie, -$ and $\div$, and none of them can add two numbers. Is that a gap in what you know, or a gap in the language? It is a gap in the language. This lesson shows where algebra ends, and what is added so that it can count.

:::why{#why}
- **The problem:** People ask for sums, averages and counts, and for “everything that can be reached”.
- **The obvious way:** Build it from the operators you have, with one more join and one more.
- **Where it hurts:** The basic operators only choose, combine and compare rows. No number comes out that did not stand in a table before.
- **The idea:** Add one operator that makes **piles** of rows and calculates one value for each pile. And know the questions for which even that is not enough.
:::

:::terms{#terms}
- **Aggregate function:** Makes one value from many: count, sum, avg, min, max.
- **Grouping $\gamma$:** Puts rows with equal values on one pile and returns one row for each pile. Some books write $\mathcal{G}$.
- **Bag:** A collection in which the same row may stand several times. SQL works with bags, algebra with sets.
- **Transitive closure:** All pairs that are connected by a path of any length.
:::

## One pile, one row

$\gamma_{method;\ count(*) \to n}(payment)$ has two parts. Before the semicolon stands what the piles are made by. Behind it stands what is calculated, and the name of the new column.

:::machine{#fig-ext-piles spec="dbms-04-ext-piles" depth="quick"}
:::

- The number of rows is the number of **different** values of $method$, here 3.
- Only the grouping columns and the results are left. $pay\_id$ is gone, because a pile has several of them.
- Without grouping columns, everything is one pile, and one row comes out.

## Sets forget, bags count

A set holds each row once. That was pleasant so far. As soon as you add, it is dangerous.

:::machine{#fig-ext-bag spec="dbms-04-ext-bag" depth="quick"}
:::

Two of the payments are 540 rupees. If you first keep only the amounts, the two rows become one, and 540 rupees are missing in the sum. So the extended algebra works with **bags** and has a sign of its own for removing copies: $\delta$.

:::intuition{#picture title="Keep this picture" depth="quick"}
The cash desk of a shop. $\sigma$ and $\pi$ sort the receipts, $\bowtie$ staples them together. $\gamma$ is the adding machine: a pile goes in, one number comes out. And throwing away “equal” receipts before adding is a bad idea.
:::

:::world{#world}
- **Reports:** Turnover per month, orders per customer, average per class: one $\gamma$ each.
- **Friends of friends:** Two steps are a join. “Connected at all” needs recursion.
- **Inside a database:** The planner turns your SQL into such a tree with $\sigma, \pi, \bowtie$ and $\gamma$, and then looks for a cheaper one.
:::

## Can algebra say it?

**Picture it:** a map of flights. One join of the table with itself finds the places with one change. The next join finds two changes. You write down an expression with five joins, and somebody opens a route with seven stops. Your expression cannot grow.

:::machine{#fig-ext-reach spec="dbms-04-ext-reach" depth="quick"}
:::

:::note{#rule-limits title="Rule: what the basic operators cannot do" depth="quick"}
1. **Calculate over rows:** sum, count and average need a value made from all rows.
2. **Follow a path of any length:** an expression with $k$ joins sees paths up to $k + 1$ arrows.
3. **Sort:** a relation is a set and has no order.

Everything that chooses, combines and **compares** a fixed number of rows is possible.
:::

::::example{#ex-which-cannot level="medium" title="Four wishes" depth="quick"}
The table is $emp(id, name, sal, boss)$. Which wish needs more than $\sigma, \pi, \times, \cup, -, \rho$: (1) the boss of a boss, (2) the highest salary, (3) the average salary, (4) everybody below employee 7, however deep?


:::step{why="It is always two steps."}
(1) is a self-join.
:::

:::step{why="Two rows at a time are compared."}
(2) is everybody minus those who are beaten.
:::

:::step{why="The average is a sum divided by a number, and it stands in no row."}
(3) is not possible.
:::

:::step{why="The depth is not fixed."}
(4) is not possible.
:::

:::answer
**(3) and (4).** For (3) you need $\gamma$. For (4) not even $\gamma$ helps, you need recursion.
:::
::::

**Spot it:** “cannot be expressed in relational algebra”, “constant length”, “reachable”, “sum”, “average”.

:::trick{#trick-how-many-rows title="How many rows do you need at once?" depth="quick"}
Ask how many rows somebody must hold in their hand to check one answer. One, two or three: algebra can do it. “All of them” or “it depends”: it cannot.


- **Works when:** the options are plain sentences about a table.
- **Fails when:** max and min. They look like “all of them”, but two rows are enough to see that somebody is **not** the largest.
- **Example:** Cycle of two: two arrows. Reachable: nobody knows how many.
:::

::::example{#ex-pairs view="row" level="easy" title="A cycle of two" adds="a fixed number of steps is a fixed number of joins" depth="quick"}
$adj(x, y)$ holds the arrows $a \to b$, $b \to a$, $b \to c$, $c \to c$. How do you find pairs that point at each other?


:::step{why="One arrow leads there, one leads back."}
Two copies with $p.y = q.x \wedge p.x = q.y$.
:::

:::step{why="It is its own way back."}
$c \to c$ is found, too.
:::

:::answer
One self-join finds $(a, b)$, $(b, a)$ and $(c, c)$.
:::

:::machine{#fig-ext-x-pairs spec="dbms-04-ext-x-pairs" depth="quick"}
:::
::::

::::example{#ex-most view="row" level="medium" title="Is max possible?" adds="a maximum is a comparison, a sum is not" depth="quick"}
Salaries are 90, 70, 80. Can basic algebra find the highest one? And the sum?


:::step{why="Nobody beats 90."}
$\pi_{pay}(t)$ minus the beaten ones is 90.
:::

:::step{why="240 stands in no row, and no operator makes a new number."}
The sum cannot be found.
:::

:::answer
**Max yes, sum no.** That is why “the highest salary” is the trap among the options.
:::

:::machine{#fig-ext-x-most spec="dbms-04-ext-x-most" depth="quick"}
:::
::::

::::example{#ex-joins-needed view="row" level="gate" title="How many joins for a chain?" adds="k joins see k + 1 arrows" depth="quick"}
A chain has the towns $v_0, v_1, \dots, v_{10}$, with one arrow from each to the next. How many joins does an expression need to find $v_{10}$ from $v_0$?


:::step{why="From $v_0$ to $v_{10}$ there are 10 arrows, and each is one row."}
Ten rows must stand side by side.
:::

:::step{why="The first row needs no join, every other one does."}
$10 - 1 = 9$
:::

:::answer
**9 joins.** For a chain with 11 arrows the same expression is one join too short.
:::
::::

:::pyq{id="cse-2001-a-24" view="row" title="A path of any length" tests="trick-how-many-rows,rule-limits" depth="quick"}
:::
:::pyq{id="cse-2000-a-1-23" view="row" title="Which one needs more?" tests="trick-how-many-rows,rule-limits" depth="quick"}
:::

:::practice{id="nx-dbms-04-09-q01" view="row" title="Four queries on a graph" depth="quick"}
:::
:::practice{id="nx-dbms-04-09-q02" view="row" title="How far with four joins?" depth="quick"}
:::

## SELECT as algebra

**Picture it:** SQL and algebra use the same word for two different things. In SQL, SELECT stands in front and chooses columns. In algebra, “selection” is $\sigma$ and chooses rows. Read a query in the order of its meaning, and all is clear.

:::machine{#fig-ext-sql spec="dbms-04-ext-sql" depth="quick"}
:::

:::note{#rule-translate title="Rule: three clauses, three operators" depth="quick"}
$$\pi_{\text{SELECT DISTINCT}}\big(\sigma_{\text{WHERE}}(\text{FROM}_1 \times \text{FROM}_2 \times \dots)\big)$$

A comma in FROM is a $\times$ and never a natural join. Without DISTINCT, SQL keeps the copies, and the plain $\pi$ of sets does not fit.
:::

::::example{#ex-to-algebra level="medium" title="Translate it" depth="quick"}
$r(A, B)$ and $s(B, C)$. Write “`SELECT DISTINCT A FROM r, s WHERE C = 5`” in algebra. Is it the same as $\pi_{A}(\sigma_{C = 5}(r \bowtie s))$?


:::step{why="FROM lists two tables and no condition on $B$."}
$r \times s$
:::

:::step{why="WHERE is the $\sigma$ on it, SELECT DISTINCT the $\pi$ outside."}
$\pi_{A}(\sigma_{C = 5}(r \times s))$
:::

:::step{why="The query never says that."}
The natural join asks for $r.B = s.B$ as well.
:::

:::answer
**Not the same.** The query returns all $A$ as soon as one row of $s$ has $C = 5$.
:::
::::

**Spot it:** a SQL query with a comma list, and options with $\times$, $\bowtie$, $\cup$ and $\cap$.

:::trick{#trick-from-first title="FROM, WHERE, SELECT" depth="quick"}
Read it in the order FROM, WHERE, SELECT and write from the inside to the outside: $\times$, $\sigma$, $\pi$.


- **Works when:** the query has only these three clauses.
- **Fails when:** GROUP BY and HAVING come in between: $\gamma$ after WHERE, then one more $\sigma$.
- **Example:** SELECT DISTINCT $a$ FROM $r, s$ WHERE $P$ is $\pi_{a}(\sigma_{P}(r \times s))$
:::

::::example{#ex-forgot view="row" level="easy" title="A condition is missing" adds="the comma alone joins nothing" depth="quick"}
$train \times station$ with only $city = Delhi$ as the condition: which train numbers come out?


:::step{why="No condition ties a train to its station."}
Every train stands beside Delhi.
:::

:::answer
**All three trains.** The missing $from\_code = code$ is the most frequent mistake with commas.
:::

:::machine{#fig-ext-x-forgot spec="dbms-04-ext-x-forgot" depth="quick"}
:::
::::

::::example{#ex-natural view="row" level="medium" title="When does ⋈ fit?" adds="only if the common names are just the tested ones" depth="quick"}
Is $\sigma_{r.A = s.A}(r \times s)$ the same as $r \bowtie s$?


:::step{why="The second $A$ column is all that differs, and $\pi$ closes it."}
$A$ is the only common name: yes.
:::

:::step{why="$\bowtie$ then also asks for equal $B$."}
$B$ is common as well: no.
:::

:::answer
**Not always.** Switch the tables in the figure and see.
:::

:::machine{#fig-ext-x-natural spec="dbms-04-ext-x-natural" depth="quick"}
:::
::::

::::example{#ex-bag-copies view="row" level="gate" title="Without the word DISTINCT" adds="π of sets removes copies, SELECT does not" depth="quick"}
$r(A, B) = \{(1, x), (1, y), (2, x)\}$. How many rows have `SELECT A FROM r` and $\pi_{A}(r)$?


:::step{why="It copies the column row by row."}
SQL returns 3 rows.
:::

:::step{why="A set holds 1 only once."}
$\pi_{A}(r) = \{1, 2\}$
:::

:::answer
**3 and 2.** In the bag algebra, $\delta(\pi_{A}(r))$ is what DISTINCT does.
:::
::::

:::pyq{id="cse-2003-cs-30" view="row" title="The comma is a product" tests="trick-from-first,rule-translate" depth="quick"}
:::

:::practice{id="nx-dbms-04-09-q03" view="row" title="What does the query mean?" depth="quick"}
:::

## Grouping with γ

**Picture it:** you want the methods with at least two payments over 1000 rupees. There are two tests here. “Over 1000” is about **one** payment and happens before the piles are made. “At least two” is about a **pile** and can only happen afterwards.

:::machine{#fig-ext-having spec="dbms-04-ext-having" depth="quick"}
:::

:::note{#rule-before-after title="Rule: σ before or after γ" depth="quick"}
$$\sigma_{\text{test on the pile}}\big(\gamma_{G;\ f(a) \to n}(\sigma_{\text{test on the row}}(r))\big)$$

In SQL the inner one is WHERE and the outer one is HAVING.
:::

::::example{#ex-two-tests level="medium" title="The order matters" depth="quick"}
$payment$ has Card: 2150, 1180, 540, and Cash: 540, 310. UPI has 8 payments, three of them over 1000, and they add up to 5470. Which methods have an average over 700? And which have at least two payments over 1000?


:::step{why="Divide each sum by its count."}
Averages: Card 1290, Cash 425, UPI 683.75.
:::

:::step{why="Cash has nothing over 1000."}
Over 1000: two by Card, three by UPI.
:::

:::answer
Average over 700: **Card**. At least two over 1000: **Card and UPI**. The second one needs a $\sigma$ on both sides of $\gamma$.
:::
::::

GATE asks about grouping in SQL questions rather than with the sign $\gamma$. The rules are the same.

**Spot it:** “for each”, “per”, “average of”, “more than two”.

:::trick{#trick-row-or-pile title="Is the test about a row or a pile?" depth="quick"}
Ask: can I decide it with a single row in my hand? Then the $\sigma$ stands inside. If I need the whole pile, it stands outside.


- **Works when:** the sentence has two numbers in it, such as “at least 2 … over 1000”.
- **Fails when:** a test on the grouping column itself. It gives the same result on both sides, and inside is cheaper.
- **Example:** First $\sigma_{amount > 1000}$, then $\gamma_{method;\ count(*) \to n}$, last $\sigma_{n \ge 2}$
:::

:::trick{#trick-star-or-column title="count(*) or count(column)?" depth="quick"}
$count(*)$ counts rows. $count(a)$ counts the rows in which $a$ is not NULL. The other functions also skip NULL.


- **Works when:** there is a NULL in the table, or an outer join before the $\gamma$.
- **Fails when:** the column is a key of the table and there is no outer join. Then both are equal.
- **Example:** Marks 80, NULL, 60: $count(*) = 3$, $count(marks) = 2$, $avg = 70$.
:::

::::example{#ex-null view="row" level="easy" title="An average with a gap" adds="avg divides by the known values" depth="quick"}
$took$ has the marks 80, NULL, 60. What are the number of rows, the number of marks and the average?


:::step{why="$count(*)$ does not look at the values."}
3 rows
:::

:::step{why="$count(marks)$ leaves out the NULL."}
2 marks
:::

:::step{why="The sum of the known marks is divided by their number."}
$140 / 2 = 70$
:::

:::answer
**3, 2 and 70**, not $140 / 3$.
:::

:::machine{#fig-ext-x-null spec="dbms-04-ext-x-null" depth="quick"}
:::
::::

::::example{#ex-zero view="row" level="medium" title="A passenger without a booking" adds="after an outer join, count a column of the other side" depth="quick"}
Every passenger with the number of their bookings, also 0. Why does $count(*)$ give 1 for passenger 8?


:::step{why="$passenger \mathrel{⟕} booking$ keeps 8 with a padded row."}
One row, so $count(*) = 1$.
:::

:::step{why="$pnr$ is NULL there."}
$count(pnr) = 0$
:::

:::answer
Use $\gamma_{pid;\ count(pnr) \to n}(passenger \mathrel{⟕} booking)$: 2 for number 2, 1 for number 6, 0 for number 8.
:::

:::machine{#fig-ext-x-zero spec="dbms-04-ext-x-zero" depth="quick"}
:::
::::

::::example{#ex-group-sizes view="row" level="gate" title="How many rows can come out?" adds="one row for each combination that is there" depth="quick"}
$r$ has 100 rows. $A$ has 5 different values and $B$ has 30. What is the largest number of rows of $\gamma_{A, B;\ count(*) \to n}(r)$?


:::step{why="Each of the 5 values may meet each of the 30."}
At most $5 \cdot 30 = 150$ different pairs.
:::

:::step{why="Each pile needs at least one row of its own."}
No more than 100 piles.
:::

:::answer
**100**, the smaller of the two. The smallest number is 30, because every $B$ value stands somewhere.
:::
::::

:::practice{id="nx-dbms-04-09-q04" view="row" title="Groups and conditions" depth="quick"}
:::
:::practice{id="nx-dbms-04-09-q05" view="row" title="Which rewriting is right?" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Basic algebra chooses, combines and compares. It does not calculate.
- $k$ joins see paths of $k + 1$ arrows. “Reachable” needs recursion.
- Max and min are possible without $\gamma$, sum, count and average are not.
- FROM is $\times$, WHERE is $\sigma$, SELECT DISTINCT is $\pi$.
- $\gamma$: one row for each pile. Test rows before it, piles after it.
- Do not close columns with a set-$\pi$ before a sum.
- $count(*)$ counts rows, $count(a)$ only the values that are known.
:::

Next: calculus, where you only describe the answer and do not say how to get it.
