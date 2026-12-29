---
id: optimisation
subject: dbms
chapter: query-processing
title: "Better plans: rewriting the tree"
order: 3
prerequisites: [nested-loop-joins]
pyq_topics: [db/ra]
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every tree is run on the rows of the train bookings, and every order of joins is tried in _checks/dbms/_lib_cost.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch11_tricks.py."
  - "The equivalence rules and the search for join orders checked against Silberschatz, Korth and Sudarshan, Database System Concepts (query optimization)."
updated: "2026-12-29"
---

Who from Mumbai has a confirmed seat? You could write every passenger beside every booking of theirs and then cross out rows. Or you cross out first, on each list, and join the few
that are left. The answer is the same. The work is not.

:::why{#why}
- **The problem:** SQL says **what** is wanted. It leaves open in which order the work is done.
- **The obvious way:** Do it as it is written: first the tables, then the join, then the conditions.
- **Where it hurts:** Two tables with 1000 rows make a product of 1,000,000. If 50 rows are wanted, nearly all of the work was for nothing.
- **The idea:** Some rewrites of the tree **never** change the answer. So try them, guess the sizes, and keep the tree that carries the fewest rows.
:::

:::terms{#terms}
- **Equivalent:** Two expressions that give the same rows on every database.
- **Push down:** To move an operator nearer to the tables, so that it works earlier.
- **Middle result:** The rows that go from one operator to the next one, and not to the user.
- **Join order:** Which tables are joined first.
- **Left-deep tree:** A join tree in which the right side of every join is a table.
:::

## Trees with the same answer

The slowest tree there is: every row beside every row, then a condition.

:::machine{#fig-product spec="dbms-11-product" depth="quick"}
:::

- A product with a condition above it **is** a join. That is its definition, so it may always be replaced.
- The thickness of a line shows how many rows flow. A good tree is thin from the bottom.

## Moves that never change the answer

Which moves are allowed? Follow one row. If it would be thrown away later in any case, it may be thrown away now.

1. **Cut a condition:** $\sigma_{a \wedge b}(r) = \sigma_a(\sigma_b(r))$. Each half can go its own way.
2. **Lower a condition:** $\sigma_a(r \bowtie s) = \sigma_a(r) \bowtie s$, when $a$ reads only columns of $r$.
3. **Turn a join round:** $r \bowtie s = s \bowtie r$, and $(r \bowtie s) \bowtie t = r \bowtie (s \bowtie t)$.
4. **Drop columns early:** a projection may go down, but it must keep the columns that are needed above, and those of the join.

:::machine{#fig-lower spec="dbms-11-lower" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Packing for a journey: throw things out **before** you carry the bag to the train, not after. And whoever packs must know what will be used on the way.
:::

:::world{#world}
- **`EXPLAIN` in PostgreSQL:** Shows the tree that was chosen, with the guessed rows on each line. `EXPLAIN ANALYZE` adds the real ones.
- **Many tables:** From 12 tables on, PostgreSQL stops trying all orders by default and searches by chance.
- **Old statistics:** When a query is suddenly slow, the guesses are often wrong. Then the best tree for the wrong numbers was chosen.
:::

## Which version is the most efficient?

**Picture it:** four trees hang on the wall. All claim to give the same answer. You walk along with two questions. Does this one really give the same? And how thick are its lines?

- First strike the trees that are **not allowed**: a condition or a projection uses a column that is not there.
- Then compare the rest: where are the rows thrown away, and when do the large tables meet?

Let the conditions sink, one after the other:

:::machine{#fig-rewrite spec="dbms-11-rewrite" depth="quick"}
:::

:::note{#rule-push title="Rule: push down" depth="quick"}
$$\sigma_{a \wedge b}(r \bowtie s) = \sigma_a(r) \bowtie \sigma_b(s)$$

This holds when $a$ reads only columns of $r$, and $b$ reads only columns of $s$. A condition that needs columns of both sides stays at the join.
:::

::::example{#ex-push level="medium" title="Where does each condition go?" depth="quick"}
$J = \text{passenger} \bowtie (\text{booking} \bowtie \text{payment})$ is filtered by three conditions: $\text{city} = \text{Delhi}$, $\text{method} = \text{UPI}$ and $(\text{amount} < 0 \,\lor\, \text{status} = \text{CAN})$. Push each one as low as it goes.


:::step{why="city is a column of passenger only."}
$\sigma_{\text{city}=\text{Delhi}}(\text{passenger})$
:::

:::step{why="method is a column of payment only."}
$\sigma_{\text{method}=\text{UPI}}(\text{payment})$
:::

:::step{why="It reads amount from payment and status from booking, and an OR cannot be cut in two."}
The third one stays right above $\text{booking} \bowtie \text{payment}$.
:::

:::answer
$\sigma_{\text{city}=\text{Delhi}}(\text{passenger}) \bowtie \sigma_{\text{amount}<0 \lor \text{status}=\text{CAN}}(\text{booking} \bowtie \sigma_{\text{method}=\text{UPI}}(\text{payment}))$
:::
::::

**Spot it:** “most efficient version of the query”, “equivalent expression”, “which optimisation is valid”, or four trees with $\sigma$ in different places.

:::trick{#trick-own-columns title="Whose columns are these?" depth="quick"}
Write the table under each column of the condition. All from one table: it goes down to that table. From two: it stays at their join.


- **Works when:** the operators above are $\times$, $\bowtie$, $\sigma$ and $\pi$.
- **Fails when:** an **outer** join is there. Below it, the condition only removes partners, and the row comes back with NULL.
- **Example:** $\sigma_{\text{status}=\text{WL}}$ above `passenger` ⟕ `booking` keeps 2 passengers. Pushed down, all 8 come out.
:::

:::trick{#trick-strike-first title="Strike first, then compare" depth="quick"}
A $\sigma$ on a column that the table lacks strikes the option. Among the rest, take the one that keeps the **large tables apart** the longest.


- **Works when:** the schemas are printed, and the small table has a strong condition.
- **Fails when:** only the large tables have a strong condition. Then filter and join those first.
- **Example:** the question of 2007 below. Two options are struck, and one of the others joins both large tables first.
:::

::::example{#ex-both-sides view="row" level="easy" title="One condition for each side" adds="a condition of two parts goes to two tables" depth="quick"}
$\sigma_{\text{city}=\text{Mumbai} \,\wedge\, \text{status}=\text{CNF}}(\text{passenger} \bowtie \text{booking})$ makes 13 rows and keeps 3. How many does the join make after pushing down?


:::step{why="city belongs to passenger."}
2 of 8 passengers stay.
:::

:::step{why="status belongs to booking."}
10 of 13 bookings stay.
:::

:::answer
**3 rows**: only those that are wanted.
:::

:::machine{#fig-x-both spec="dbms-11-ex-both-sides" depth="quick"}
:::
::::

::::example{#ex-too-narrow view="row" level="medium" title="A projection that takes too much" adds="a pushed projection keeps the join column" depth="quick"}
Wanted is $\pi_{\text{name}}(\text{passenger} \bowtie \sigma_{\text{train\_no}=29101}(\text{booking}))$. May $\pi_{\text{name}}$ go down to `passenger`?


:::step{why="The join compares pid."}
$\pi_{\text{name}}(\text{passenger})$ has no `pid`. Nothing would be left to join on, and the two people called Ravi Kumar could not be told apart.
:::

:::answer
**Only as $\pi_{\text{pid, name}}(\text{passenger})$.** $\pi_{\text{name}}$ stays at the top as well.
:::

:::machine{#fig-x-narrow spec="dbms-11-ex-too-narrow" depth="quick"}
:::
::::

::::example{#ex-saved view="row" level="gate" title="How many rows are saved?" adds="the gain as a number, with estimated sizes" depth="quick"}
`passenger`: 10,000 rows from 20 cities. `booking`: 50,000 rows, a tenth of them waiting. Each booking has one passenger. How many rows does the join make for $\sigma_{\text{city}=\text{Delhi} \wedge \text{status}=\text{WL}}$, before and after pushing down?


:::step{why="Every booking finds its passenger."}
Before: 50,000
:::

:::step{why="The two filters leave 500 and 5000."}
After: $\tfrac{500 \cdot 5000}{10{,}000} = 250$
:::

:::answer
**50,000 against 250.** The second join makes exactly the rows of the result.
:::
::::

:::note{#about-2007 title="About the next question" depth="quick"}
The list of answers we started from named C. We could not find an official key. C and D test `b-city` in tables that have no such column, so they cannot be right, and **we give A**.
:::

:::pyq{id="it-2007-cs-68" view="row" title="Accounts in Agra with nothing in them" tests="trick-strike-first" depth="quick"}
:::

:::practice{id="nx-dbms-11-06-q01" view="row" title="Which rewrite keeps the answer?" depth="quick"}
:::
:::practice{id="nx-dbms-11-06-q02" view="row" title="Rows after pushing down" depth="quick"}
:::
:::practice{id="nx-dbms-11-06-q03" view="row" title="True about rewriting" depth="quick"}
:::

## In which order to join?

**Picture it:** passengers, bookings and trains lie in three piles, and you may join only two piles at a time. The last join always gives the same list. Only the pile **in between**
depends on which two you take first.

- The final result is the same for each order. So compare the **middle results**.
- Two tables without a common condition make a product. That is rarely a good start.

:::machine{#fig-orders spec="dbms-11-orders" depth="quick"}
:::

The figure keeps only the **best** tree for each set of tables. A larger set is then built from two smaller ones, and no smaller question is asked twice. This is **dynamic programming**.

:::note{#rule-trees title="Rule: how many trees?" depth="quick"}
$$\text{left-deep trees: } n!$$

$$\text{all trees: } \frac{(2(n-1))!}{(n-1)!}$$

Left and right are told apart. For $n = 4$: 24 and 120. With dynamic programming only $2^n - 1$ sets of tables are kept.
:::

:::machine{#fig-trees spec="dbms-11-trees" depth="quick"}
:::

::::example{#ex-order level="medium" title="Three tables, three beginnings" depth="quick"}
$P$: 100 passengers. $B$: 1000 bookings. $T$: 2 trains that are left of 20. Each booking has one passenger and one train. Which pair comes first?


:::step{why="Every booking finds its passenger."}
$P \bowtie B$: $1000$ rows
:::

:::step{why="2 of 20 trains, evenly spread."}
$T \bowtie B$: $1000 \cdot \tfrac{2}{20} = 100$ rows
:::

:::step{why="No common column."}
$P \times T$: $100 \cdot 2 = 200$ rows
:::

:::answer
**$T \bowtie B$ first**, then $P$. The middle result has 100 rows and not 1000.
:::
::::

**Spot it:** three or more tables with their numbers of rows, “join order”, “intermediate result”, “left-deep”, or “how many join orders are possible”.

:::trick{#trick-smallest-pair title="Three tables: the smallest pair first" depth="quick"}
Work out the size of each pair. Start with the smallest. The last join is the same for all, so nothing else needs to be counted.


- **Works when:** there are exactly **three** tables, and rows are counted.
- **Fails when:** there are four or more. The smallest pair may break up two pairs that would have been good together.
- **Example:** 1000, 100 and 200 rows: start with 100.
:::

:::trick{#trick-skip-product title="Skip pairs without a condition" depth="quick"}
Draw the tables as points and the conditions as lines. Start only with pairs that have a line.


- **Works when:** the tables are large. A product of two of them is larger than any join on a key.
- **Fails when:** two tiny tables both meet one huge table. Their product can be smaller than each of the joins.
- **Example:** 2 rows and 3 rows beside a table with 100,000: the product has 6, the joins have thousands.
:::

::::example{#ex-count view="row" level="easy" title="Orders for five tables" adds="counting trees with both formulas" depth="quick"}
How many left-deep trees and how many trees of any shape join 5 tables?


:::step{why="Any order from left to right."}
$5! = 120$
:::

:::step{why="n − 1 = 4."}
$\tfrac{8!}{4!} = \tfrac{40320}{24}$
:::

:::answer
**120 and 1680.**
:::
::::

::::example{#ex-chain view="row" level="medium" title="A chain of three" adds="sizes given as shares of the product" depth="quick"}
$A$, $B$, $C$ have 10, 100 and 1000 rows. A pair of $A$ and $B$ matches in 1 of 100 cases, a pair of $B$ and $C$ too. $A$ and $C$ have no condition. Which order is best?


:::step{why="Rows times rows times share."}
$A \bowtie B$: $10 \cdot 100 \cdot 0.01 = 10$
:::

:::step{why="The same for the others."}
$B \bowtie C$: 1000, and $A \times C$: 10,000
:::

:::answer
**$(A \bowtie B) \bowtie C$**, with 10 rows in the middle.
:::

:::machine{#fig-x-chain spec="dbms-11-ex-chain" depth="quick"}
:::
::::

::::example{#ex-four view="row" level="gate" title="Four tables" adds="two middle results are added up" depth="quick"}
$A$, $B$, $C$, $D$ have 100, 10, 50 and 200 rows. The shares are $AB$: 0.1, $BC$: 0.02, $CD$: 0.005. Which tree has the fewest rows in the middle?


:::step{why="The three pairs with a condition."}
$AB$: 100, $BC$: 10, $CD$: 50
:::

:::step{why="Grow BC by one table."}
$BCD$: $10 \cdot 200 \cdot 0.005 = 10$, but $ABC$: $10 \cdot 100 \cdot 0.1 = 100$
:::

:::step{why="Compare with two pairs side by side."}
$BC$, then $BCD$: $10 + 10 = 20$. $AB$ and $CD$: $100 + 50 = 150$
:::

:::answer
**$((B \bowtie C) \bowtie D) \bowtie A$, 20 rows.**
:::

:::machine{#fig-x-four spec="dbms-11-ex-four" depth="quick"}
:::
::::

:::practice{id="nx-dbms-11-06-q04" view="row" title="Which pair first?" depth="quick"}
:::
:::practice{id="nx-dbms-11-06-q05" view="row" title="Counting join trees" depth="quick"}
:::

## Your turn: make the cheapest plan

Now you are the optimiser. `passenger` has 6000 rows in 200 blocks, `booking` has 24,000 rows in 400. Make the choices, read the bill in the last step, and solve the three tasks.

:::machine{#fig-lab spec="dbms-11-lab" depth="quick"}
:::

- A condition on the **inner** table of a loop saves no reading: the table runs past in full.
- More memory can win more than a clever tree. And a clever tree needs less memory.

:::summary{#summary title="On one screen" depth="quick"}
- Equivalent trees give the same rows. The best one carries the fewest.
- A product with a condition is a join.
- Push $\sigma$ down to the table that has all its columns.
- Push $\pi$ down, but keep the join columns and all that is used above.
- Below an outer join, a pushed condition can change the answer.
- Compare middle results. The final one is the same for each order.
- $n!$ left-deep trees, $(2(n-1))!/(n-1)!$ of any shape.
:::

Next: many programs change the same rows at the same time. That needs transactions.
