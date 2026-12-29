---
id: estimating-sizes
subject: dbms
chapter: query-processing
title: Estimating sizes
order: 1
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every estimate is counted on evenly spread values by _checks/dbms/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch11_tricks.py."
  - "The estimates checked against Silberschatz, Korth and Sudarshan, Database System Concepts (estimating statistics of expression results), and the PostgreSQL documentation (row estimation examples)."
updated: "2026-12-29"
---

The railway wants a list: who from Delhi is still waiting for a seat? The database can look for the people from Delhi first, or for the waiting bookings first. One way takes a moment, the other
one a minute. It must choose **before** it has read a single row. So it guesses, thousands of times a day.

:::why{#why}
- **The problem:** Two plans give the same answer. The cheaper one is the one that makes fewer rows on the way. Before a plan runs, nobody knows how many rows that is.
- **The obvious way:** Run both and count.
- **Where it hurts:** Then the work is done twice before it begins, and with ten possible plans ten times.
- **The idea:** Keep a few numbers about every table: how many rows, how many different values, the smallest and the largest. From these, **guess** what share of the rows passes.
:::

:::terms{#terms}
- **$n_r$:** The number of rows of table $r$.
- **$V(A, r)$:** The number of **different** values in column $A$ of $r$. We say “the values of $A$”.
- **Selectivity:** The share of the rows that a condition keeps, a number from 0 to 1.
- **Evenly spread (uniform):** Every value occurs equally often. This is an assumption.
- **Independent:** Knowing $A$ tells nothing about $B$. This is an assumption too.
:::

## Which filter first?

A plan can filter the passengers or the bookings before it joins them. To choose, the optimiser must know what comes **out** of each filter.

:::machine{#fig-guess spec="dbms-11-guess" depth="quick"}
:::

- The catalog knows how many rows go **in**. It has counted them.
- What comes **out** depends on the condition. There are too many possible conditions to store a number for each.
- So the number has to be worked out from the little that is stored.

## One value out of many

The simplest question is: how many passengers live in Agra?

1. **Say “all of them”.** Safe, but useless: every plan looks equally bad.
2. **Divide by the number of cities.** 1000 passengers from 4 cities: 250 each. *Fails:* if most of them live in Agra.
3. **Count the frequent values too.** Better numbers, but the same division for the rest.

:::machine{#fig-bars spec="dbms-11-bars" depth="quick"}
:::

GATE always takes the second way and says so: “uniformly distributed”. Real systems take the third.

:::intuition{#picture title="Keep this picture" depth="quick"}
A field with one cell for every pair of values, and the rows spread over it like seed, evenly. A condition paints a part of the field. The painted **share** of the field is the share
of the rows.
:::

:::world{#world}
- **PostgreSQL:** The command `ANALYZE` looks at a sample of each table and stores the number of values, the most frequent ones and a histogram.
- **Rows expected, rows found:** `EXPLAIN ANALYZE` shows the guess beside the truth. When they are far apart, the plan is often a bad one.
- **Two columns that belong together:** City and pin code are not independent. Multiplying their shares gives far too few rows, a classic cause of slow queries.
:::

## How many rows does σ keep?

**Picture it:** the railway writes to everybody who booked more than 6 days ahead, **or** who travels as two. How many letters is that? Adding the early ones and the pairs is
nearly right. But a pair that booked early has been counted two times.

- One condition paints whole columns of the field. The other one paints whole rows.
- With **and**, only the crossing counts. With **or**, everything painted counts, and the crossing counts once.

:::machine{#fig-share spec="dbms-11-share" depth="quick"}
:::

:::note{#rule-share title="Rule: the share of the rows that passes" depth="quick"}
$$p_{A = v} = \frac{1}{V(A, r)}$$

$$p_{A \le v} = \frac{v - \min}{\max - \min}$$

$$p_{\text{and}} = p \cdot q$$

$$p_{\text{or}} = p + q - p \cdot q$$

The rows are $n_r$ times the share. For **not**, take $1 - p$. The second line is for values on a line. When the values are **whole numbers**, count them: how many pass, out of how many.
:::

::::example{#ex-or level="medium" title="A field of 50 cells" depth="quick"}
$r(A, B)$ has 1000 rows. $A$ takes the whole numbers 1 to 10 and $B$ takes 1 to 5, evenly and independently, like the days and the people in the figure. How many rows does $\sigma_{A > 6 \,\lor\, B = 2}(r)$ keep?


:::step{why="7, 8, 9, 10 pass, out of 10 values."}
$p = \tfrac{4}{10}$
:::

:::step{why="One value of five."}
$q = \tfrac{1}{5}$
:::

:::step{why="The crossing was added twice, so it is taken away once."}
$\tfrac{4}{10} + \tfrac{1}{5} - \tfrac{4}{50} = \tfrac{26}{50}$
:::

:::answer
$1000 \cdot \tfrac{26}{50} = $ **520 rows**. Check it in the figure: 26 of the 50 cells are painted.
:::
::::

**Spot it:** “estimated number of tuples”, “uniformly distributed”, “independently distributed”, with ranges of values for the columns.

:::trick{#trick-losers title="For OR, count the losers" depth="quick"}
A row fails only if it fails **every** condition. Multiply the shares that fail, and take the rest: $1 - (1 - p)(1 - q)$.


- **Works when:** the columns are independent. It is best for three conditions or more.
- **Fails when:** both conditions are on the **same** column. $A = 1 \lor A = 2$ cannot overlap: just add.
- **Example:** shares $\tfrac12$ and $\tfrac13$: $1 - \tfrac12 \cdot \tfrac23 = \tfrac23$.
:::

:::trick{#trick-fence title="Whole numbers: count both ends" depth="quick"}
From 6 to 20 there are $20 - 6 + 1 = 15$ whole numbers, not 14. Count what passes in the same way.


- **Works when:** the question says integers, or lists the values.
- **Fails when:** the values lie in an interval such as $[0, 500]$. Then divide lengths, without the $+1$.
- **Example:** $A > 10$ in 6 to 20: 11 to 20 pass, so $\tfrac{10}{15}$.
:::

::::example{#ex-interval view="row" level="easy" title="A length out of a length" adds="on an interval, lengths are compared and nothing is counted" depth="quick"}
600 rows have a price evenly spread over $[200, 800]$. How many have a price up to 350?


:::step{why="The interval does not begin at 0."}
$\dfrac{350 - 200}{800 - 200} = \dfrac{150}{600} = \dfrac14$
:::

:::answer
$600 \cdot \tfrac14 = $ **150 rows**. With $\tfrac{350}{800}$ you would forget where the values begin.
:::

:::machine{#fig-x-interval spec="dbms-11-ex-interval" depth="quick"}
:::
::::

::::example{#ex-and view="row" level="medium" title="Both must hold" adds="with AND only the crossing is left" depth="quick"}
960 rows. $A$ takes 1 to 8, $B$ takes 1 to 6. How many rows have $A \le 3$ **and** $B \ge 5$?


:::step{why="1, 2, 3 pass."}
$p = \tfrac38$
:::

:::step{why="5 and 6 pass."}
$q = \tfrac26$
:::

:::answer
$960 \cdot \tfrac38 \cdot \tfrac26 = $ **120 rows**.
:::

:::machine{#fig-x-and spec="dbms-11-ex-and" depth="quick"}
:::
::::

::::example{#ex-not view="row" level="gate" title="Everything but one value" adds="a condition with ≠ keeps nearly all, so count what fails" depth="quick"}
1200 rows. $A$ takes 1 to 6, $B$ takes 1 to 10. How many rows does $\sigma_{A \ne 4 \,\lor\, B \le 2}$ keep?


:::step{why="A row fails when A is 4 and B is above 2."}
$\tfrac16 \cdot \tfrac{8}{10} = \tfrac{8}{60}$ fail
:::

:::step{why="The rest passes."}
$1 - \tfrac{8}{60} = \tfrac{52}{60}$
:::

:::answer
$1200 \cdot \tfrac{52}{60} = $ **1040 rows**.
:::

:::machine{#fig-x-not spec="dbms-11-ex-not" depth="quick"}
:::
::::

::::example{#ex-three view="row" level="gate" title="Three conditions with OR" adds="with three conditions the losers save six terms" depth="quick"}
800 rows, three independent columns. The conditions keep $\tfrac12$, $\tfrac14$ and $\tfrac15$ alone. How many rows pass at least one?


:::step{why="A row is lost only when it fails all three."}
$\tfrac12 \cdot \tfrac34 \cdot \tfrac45 = \tfrac{3}{10}$
:::

:::answer
$800 \cdot \tfrac{7}{10} = $ **560 rows**.
:::
::::

:::pyq{id="cse-2021-1-cs-23" view="row" title="A range or one value" tests="trick-losers" depth="quick"}
:::
:::pyq{id="it-2007-cs-65" view="row" title="Up to 100 out of 500" tests="trick-fence" depth="quick"}
:::

:::practice{id="nx-dbms-11-01-q01" view="row" title="Early, or four people" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q02" view="row" title="Two conditions on one column" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q03" view="row" title="True about estimates" depth="quick"}
:::

## How many rows does a join give?

**Picture it:** sort the bookings by train number, and the trains too. All bookings of one train stand together, and beside them the row of that train. A row meets every row with the same number on the other side, and nobody else.

- The rows with one value meet in one **rectangle**: some from here, times some from there.
- There is one rectangle for each value that both sides have.

:::machine{#fig-match spec="dbms-11-match" depth="quick"}
:::

The step that is an assumption: the side with fewer values has only values that the other side has too. In a foreign key this is really so.

:::note{#rule-join title="Rule: the size of a join on one column" depth="quick"}
$$n_{r \bowtie s} = \frac{n_r \cdot n_s}{\max\big(V(B, r),\, V(B, s)\big)}$$

All pairs, divided by the **larger** number of values. With more values, two rows are less likely to meet. If $B$ is a key of $s$, then $V(B, s) = n_s$ and the answer is $n_r$: each row finds one partner.
:::

::::example{#ex-join level="medium" title="Two values too many" depth="quick"}
$r(A, B)$ has 120 rows with 6 values of $B$. $s(B, C)$ has 60 rows with 4 values of $B$. How many rows does $r \bowtie s$ have?


:::step{why="Evenly spread."}
One value has $\tfrac{120}{6} = 20$ rows in $r$ and $\tfrac{60}{4} = 15$ rows in $s$.
:::

:::step{why="Every row meets every row with the same value."}
$20 \cdot 15 = 300$ rows for one value
:::

:::step{why="Only 4 values stand on both sides."}
$4 \cdot 300 = 1200$
:::

:::answer
**1200 rows**. The formula says the same: $\tfrac{120 \cdot 60}{6}$.
:::
::::

**Spot it:** “estimate the size of the join”, two numbers of tuples and the words “distinct values”, or $V(A, r)$.

:::trick{#trick-key-side title="A key on one side: take the other side" depth="quick"}
When the column is the key of $s$ and a foreign key in $r$, every row of $r$ finds exactly one row of $s$. The answer is $n_r$.


- **Works when:** the foreign key has no NULL, and $s$ is complete.
- **Fails when:** $s$ was filtered first. If half of $s$ is left, only half of the rows find a partner.
- **Example:** 24,000 bookings joined with 200 trains: 24,000 rows.
:::

::::example{#ex-fk view="row" level="easy" title="Every booking has one train" adds="with a key on one side the formula falls back to one table" depth="quick"}
60 bookings, 6 trains. `train_no` is the key of `train`, and all six occur. How large is the join?


:::step{why="A key has as many values as rows."}
$V = 6$ on both sides
:::

:::answer
$\tfrac{60 \cdot 6}{6} = $ **60 rows**.
:::

:::machine{#fig-x-fk spec="dbms-11-ex-fk" depth="quick"}
:::
::::

::::example{#ex-more-values view="row" level="medium" title="More values on the other side" adds="the larger number divides, whichever table it comes from" depth="quick"}
$r$ has 80 rows with 4 values of $C$, $s$ has 70 rows with 7. How large is $r \bowtie s$?


:::step{why="Three values of s find no partner."}
$4 \cdot \tfrac{80}{4} \cdot \tfrac{70}{7} = 4 \cdot 20 \cdot 10$
:::

:::answer
**800 rows**. Dividing by 4 would give 1400, as if the lonely values had partners.
:::

:::machine{#fig-x-more-values spec="dbms-11-ex-more-values" depth="quick"}
:::
::::

::::example{#ex-filter-join view="row" level="gate" title="First a filter, then a join" adds="a filter on one side cuts the join by the same share" depth="quick"}
24,000 bookings, 200 trains, `train_no` is the key of `train`. `train` has 4 values of `from_code`. How many rows does $\sigma_{\text{from\_code} = \text{JP}}(\text{train}) \bowtie \text{booking}$ have?


:::step{why="One of four values."}
$\tfrac{200}{4} = 50$ trains are left
:::

:::step{why="One train has 24,000 / 200 bookings."}
$120$ for each
:::

:::answer
$50 \cdot 120 = $ **6000 rows**: a quarter of the full join.
:::
::::

:::practice{id="nx-dbms-11-01-q04" view="row" title="A join with 40 and 50 values" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q05" view="row" title="Bookings from one city" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Rows kept = all rows × the share that passes.
- $A = v$: one of $V$ values. A range: count whole numbers with both ends, or divide lengths.
- AND: multiply. OR: add and take the crossing away once, or 1 − the losers.
- Join: all pairs divided by the larger number of values.
- A key on one side: as many rows as the other side.
- Evenly spread and independent are assumptions. Real data often breaks them.
:::

Next: what it costs to join two tables.
