---
id: types-and-numbers
subject: sql
chapter: working-with-values
title: "Types, numbers and rounding"
order: 1
prerequisites: [first-select]
pyq_topics: [db/sql]
est_minutes: 35
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 4.2.9, 8.1 and 9.3; MySQL 8.4 manual, section 14.6.1."
updated: "2026-12-28"
---

Three friends share a ticket of 1180 rupees. The app says 393 each, and everybody pays.
**One rupee is missing, and no error was shown.**

The database has divided a whole number by a whole number. This lesson shows where numbers lose something, and how you keep it.

Scope: **beyond GATE**. Interviews and real reports are full of it.

:::why{#why}
- **The problem:** People want shares, percentages and averages, not only stored numbers.
- **The obvious way:** Write the formula as on paper.
- **Where it hurts:** On paper 7 / 2 is 3.5. In SQL it is 3, if both numbers are whole.
- **The idea:** Every value has a **type**, and the type decides how it is computed. Choose the type, then the formula.
:::

:::terms{#terms}
- **integer:** A whole number up to about 2 billion. `bigint` goes much further.
- **numeric:** A decimal number, exact. `numeric(8, 2)`: 8 digits, 2 of them behind the point.
- **float8:** Also called `double precision`. Very fast, very wide, and only nearly exact.
- **Cast:** Changing the type: `amount::numeric`, or `CAST(amount AS numeric)`.
:::

## Sharing 1180 rupees with whole coins

Lay 1180 coins of one rupee on three piles, one after the other.

1. After 393 rounds each pile has 393 coins.
2. One coin is left. It cannot be cut.
3. So 1180 / 3 is 393, and 1180 % 3 is 1.

That is integer division. It is not a mistake: with coins there is no better answer. With paise there is one.

:::sql{#sql-first db="railway" title="The share and what is left"}
```sql
SELECT DISTINCT amount, amount / 3 AS share, amount % 3 AS left_over
FROM fare
ORDER BY amount;
```
:::

:::world{#world}
- **Bills:** Tax is computed in paise and rounded once, at the end. The law says how.
- **Page numbers:** 41 results, 10 on a page: `ceil(41 / 10.0)` pages.
- **Science:** Measured values are never exact, so `float8` is the right type for them.
- **Views of a video:** In 2014 a music video passed 2,147,483,647 views, and the counter had to become a larger type.
:::

## Integer or decimal division

**Picture it:** a pile of coins against a pile of coins and paise. The first can only be dealt out whole.

:::machine{#fig-divide spec="sql-03-divide" depth="quick"}
:::

**Rule:** integer / integer is an integer, cut towards zero. If one side is a decimal, the result is a decimal. `a % b` is the rest.

::::example{#ex-seven level="easy" title="Seven halves" depth="quick"}
What do `7 / 2`, `7 / 2.0` and `-7 / 2` give?

:::step{why="Two integers: the part behind the point is cut."}
`7 / 2` is 3.
:::

:::step{why="2.0 is a decimal, so everything is."}
`7 / 2.0` is 3.5.
:::

:::answer
**3, 3.5 and −3.** The cut goes towards zero, also below it.
:::
::::

**Spot it:** a share, a percentage or a rate that comes out as 0 or as a round number.

:::trick{#trick-type title="Ask for the types first" depth="quick"}
Before you compute, write the type over each number. Two integers: cut. One decimal: exact. Go from the inside of the brackets to the outside.

- **Works when:** the expression has a `/` in PostgreSQL, SQL Server or SQLite.
- **Fails when:** the database is MySQL or Oracle: there `7 / 2` is 3.5.
- **Example:** `(7 / 2) * 2.0`: the brackets give 3, so the end is 6.0.
:::

::::example{#ex-percent view="row" level="easy" title="A percentage that is always 0" adds="the order of * and /" depth="quick"}
What part of 2150 is each payment, in percent?

:::step{why="A smaller integer divided by a larger one is 0."}
`amount / 2150 * 100` gives 0.
:::

:::step{why="Multiply first, and the number is large before it is cut."}
`amount * 100 / 2150` gives 54.
:::

:::answer
Write `amount * 100.0 / 2150`. Then nothing is cut.
:::

:::machine{#fig-ex-percent spec="sql-03-ex-percent" depth="quick"}
:::
::::

::::example{#ex-who view="row" level="medium" title="A cast that comes too late" adds="where the cast must stand" depth="quick"}
Is `(amount / 4)::numeric` the same as `amount::numeric / 4`?

:::step{why="Brackets first: integer by integer."}
310 / 4 is 77, and as numeric it is still 77.
:::

:::answer
**No.** The second gives 77.5. Convert **before** the division.
:::

:::machine{#fig-ex-who spec="sql-03-ex-who" depth="quick"}
:::
::::

::::example{#ex-avg view="row" level="gate" title="sum / count against avg" adds="two integers hidden in functions" depth="quick"}
`x` is an integer column with 1, 2, 2. What do `sum(x) / count(*)` and `avg(x)` give?

:::step{why="sum and count of integers are whole numbers."}
5 / 3 is 1.
:::

:::step{why="avg works with numeric."}
1.6666666666666667
:::

:::answer
**1 and 1.67.** The same formula on paper, two answers in SQL.
:::
::::

:::practice{id="nx-sql-03-01-q01" view="row" title="Cut part and rest" depth="quick"}
:::
:::practice{id="nx-sql-03-01-q02" view="row" title="Which one prints 37.5?" depth="quick"}
:::
:::solve{id="nx-sql-03-01-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-03-01-s04" view="row" depth="quick"}
:::

## Money: numeric against float

**Picture it:** try to write one third as 0.333… You stop somewhere, and a little is missing. A computer that counts in halves has the same trouble with one tenth.

:::machine{#fig-float spec="sql-03-float" depth="quick"}
:::

**Rule:** `numeric` is exact for decimal numbers: use it for money. `float8` is fast and nearly right: use it for measured values, and never compare it with `=`.

::::example{#ex-bytes level="easy" title="Which type?" depth="quick"}
A price, the distance to a star, and the number of passengers.

:::step{why="A price must be exact to the paisa."}
`numeric(8, 2)`
:::

:::step{why="A distance is measured. The twelfth digit is not known anyway."}
`float8`
:::

:::answer
The passengers are counted, so `integer`.
:::
::::

**Spot it:** totals that end in …0000001 or …9999999, or a `=` that is false although both sides look the same.

:::trick{#trick-exact title="Counted, priced or measured?" depth="quick"}
Ask how the number came into the world. Counted: `integer`. Priced: `numeric`. Measured: `float8`.

- **Works when:** you choose the type of a new column.
- **Fails when:** it is a code: a phone number or a PIN is `text`. Nobody adds them, and a leading 0 would be lost.
- **Example:** marks with half points are given, not measured: `numeric(4, 1)`.
:::

::::example{#ex-equal view="row" level="easy" title="0.1 + 0.2 = 0.3?" adds="why = fails with float8" depth="quick"}
Is it true in both types?

:::step{why="float8 holds all three numbers only nearly."}
The left side is 0.30000000000000004: false.
:::

:::answer
**Only in numeric.** For float8 ask if the two are close: `abs(a - b) < 0.000001`.
:::

:::machine{#fig-ex-equal spec="sql-03-ex-equal" depth="quick"}
:::
::::

::::example{#ex-store view="row" level="medium" title="Too many digits" adds="what numeric(6, 2) does to a value" depth="quick"}
A column is `numeric(6, 2)`. You insert 12.345, 9999.99 and 10000. What happens?

:::step{why="Behind the point it rounds, in front of it, it refuses."}
12.345 becomes 12.35.
:::

:::answer
9999.99 is the largest that fits. **10000 is an error.**
:::

:::machine{#fig-ex-store spec="sql-03-ex-store" depth="quick"}
:::
::::

::::example{#ex-big view="row" level="gate" title="A product that is too large" adds="overflow of integer" depth="quick"}
2,000,000 videos with 2000 views each. Why does `2000000 * 2000` stop?

:::step{why="Two integers give an integer, and its end is 2,147,483,647."}
4,000,000,000 has no room.
:::

:::answer
Make one side `bigint` **before** the multiplication.
:::

:::machine{#fig-ex-big spec="sql-03-ex-big" depth="quick"}
:::
::::

:::practice{id="nx-sql-03-01-q03" view="row" title="The type for a bank" depth="quick"}
:::

## Round, cut, go up, go down

**Picture it:** you stand on a stair between two floors. `floor` goes down, `ceil` goes up, `round` takes the nearer one, `trunc` goes towards the ground floor.

:::machine{#fig-round spec="sql-03-round" depth="quick"}
:::

**Rule:** `round(x, 2)` keeps two digits behind the point. From the exact middle, `numeric` goes away from zero, `float8` to the even neighbour. `trunc` cuts, `floor` goes down, `ceil` goes up.

::::example{#ex-minus level="easy" title="Below zero" depth="quick"}
What do `trunc(-1.7)` and `floor(-1.7)` give?

:::step{why="trunc removes what stands behind the point."}
−1
:::

:::step{why="Down means to the left, and there lies −2."}
−2
:::

:::answer
**−1 and −2.** Above zero the two agree.
:::
::::

**Spot it:** “how many boxes”, “full hours”, “to two decimals”, “to the next hundred”.

:::trick{#trick-line title="Draw the line, then walk" depth="quick"}
Mark the number between its two whole neighbours. Then walk: left for `floor`, right for `ceil`, to zero for `trunc`, to the nearer one for `round`.

- **Works when:** the number is negative, or you do not remember which one goes where.
- **Fails when:** it lies exactly in the middle and you do not know the type.
- **Example:** `round(0.5)` is 1 for `numeric` and 0 for `float8`.
:::

::::example{#ex-minutes view="row" level="easy" title="135 minutes" adds="/ and % as a pair" depth="quick"}
Print hours and minutes.

:::step{why="Full hours: the cut is what we want."}
135 / 60 = 2
:::

:::step{why="The rest that makes no full hour."}
135 % 60 = 15
:::

:::answer
**2 h 15 min.** The same pair gives rupees and paise, or page and line.
:::

:::machine{#fig-ex-minutes spec="sql-03-ex-minutes" depth="quick"}
:::
::::

::::example{#ex-boxes view="row" level="medium" title="Boxes of six" adds="ceil on a value that is cut already" depth="quick"}
10 pieces, 6 in a box. Why does `ceil(qty / 6)` say 1?

:::step{why="The brackets come first: 10 / 6 is 1."}
ceil(1) is 1.
:::

:::answer
Write `ceil(qty / 6.0)`: ceil(1.67) is **2**.
:::

:::machine{#fig-ex-boxes spec="sql-03-ex-boxes" depth="quick"}
:::
::::

::::example{#ex-hundred view="row" level="gate" title="Round to hundreds" adds="a negative number of digits" depth="quick"}
What do `round(1449, -2)` and `round(round(1449, -1), -2)` give?

:::step{why="−2 means: two places in front of the point."}
1400, because 49 is below 50.
:::

:::step{why="Twice: 1449 to 1450, and 1450 to 1500."}
The first step has moved the number to the middle.
:::

:::answer
**1400 and 1500.** Round only once, at the very end.
:::
::::

:::practice{id="nx-sql-03-01-q04" view="row" title="Three functions below zero" depth="quick"}
:::
:::practice{id="nx-sql-03-01-q05" view="row" title="Pages for 25 pictures" depth="quick"}
:::
:::solve{id="nx-sql-03-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-03-01-s03" view="row" depth="quick"}
:::

:::summary{#summary}
- integer / integer is cut: `7 / 2` is 3. One decimal side is enough for 3.5.
- Convert before the division, multiply before you divide.
- Money is `numeric`. `float8` is for measured values, never with `=`.
- `integer` ends at 2,147,483,647. Then use `bigint`.
- `floor` down, `ceil` up, `trunc` to zero, `round` to the nearest.
- Round once, at the end.
:::
