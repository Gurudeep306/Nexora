---
id: algebra-to-sql
subject: sql
chapter: queries-inside-queries
title: "One question in algebra, calculus and SQL"
order: 7
prerequisites: [with-queries]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.3.3 (DISTINCT), 7.4 (Combining Queries) and 9.2 (Comparison Functions and Operators)."
updated: "2026-12-29"
---

An exam asks: how many rows has $\pi_{city}(passenger)$? Ravi has the table on the laptop, types `SELECT city FROM passenger` and counts eight. The key says four.

Both are right. They answered in two languages, and the languages do not count in the same way.

:::why{#why}
- **The problem:** A question may come as algebra, as calculus or as SQL, and the four options below it in another one.
- **The obvious way:** Translate sign by sign, as with a dictionary.
- **Where it hurts:** This works for the values. But SQL keeps repeated rows and knows `NULL`, and the other two do not.
- **The idea:** Translate the parts, then ask two questions: can a row come twice? Can a value be unknown?
:::

:::terms{#terms}
- **Algebra:** A recipe. $\sigma$ chooses rows, $\pi$ columns, $\bowtie$ joins, $-$ takes away, $\div$ means “every”.
- **Calculus:** A description. $\exists$ there is, $\forall$ for all, $\neg$ not, $\Rightarrow$ if … then.
- **Set:** Holds nothing twice. Algebra and calculus work with sets.
- **Bag:** May hold a row many times. The answer of a `SELECT` is a bag.
:::

## Eight rows or four?

:::machine{#fig-cities spec="sql-06-l-cities" depth="quick"}
:::

- No value is wrong. Four rows are only repeats.
- “How many rows” and every `count` or `sum` depend on it.

## By hand: from a sentence to three languages

“Who has a booking on train 29311?”

1. **Tables:** `booking` alone is enough.
2. **Condition:** `train_no = 29311`. Algebra: $\sigma$. SQL: `WHERE`.
3. **Shown:** `pid`. Algebra: $\pi$. SQL: `SELECT`.
4. **Twice?** A passenger may book two days, so yes: `DISTINCT`.
5. **Unknown?** Neither column can be `NULL`.

:::sql{#sql-try db="railway" title="π[pid](σ[train_no = 29311](booking))" guess="Which passengers are they?"}
```sql
SELECT DISTINCT pid
FROM booking
WHERE train_no = 29311
ORDER BY pid;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Algebra is a recipe, calculus is a photo of the finished dish. SQL is the order to the kitchen. And this kitchen sends the same plate twice if you do not say “once”.
:::

:::world{#world}
- **The database itself:** PostgreSQL turns every `SELECT` into a tree of algebra operators before it runs. `EXPLAIN` shows this tree.
- **Data tools:** pandas and Spark have `filter`, `select` and `join`. They are $\sigma$, $\pi$ and $\bowtie$, on bags.
- **When not to use it:** Sorting, sums and groups have no sign in basic algebra. There you start from SQL.
:::

## Translate part by part

**Picture it:** three sheets of music for one song. The notes look different, but at each beat all three play the same tone.

:::machine{#fig-steps spec="sql-06-l-steps" depth="quick"}
:::

**Rule:** $\sigma$ is `WHERE`, $\pi$ is `SELECT DISTINCT`, $\bowtie$ is `JOIN`, $\exists$ is `EXISTS`, $-$ and $\neg\exists$ are `NOT EXISTS`, $\div$ and $\forall$ are `NOT EXISTS` twice.

::::example{#ex-words level="medium" title="Read it back in words" depth="quick"}
What does $\pi_{pid}(passenger) - \pi_{pid}(\sigma_{status = \text{'WL'}}(booking))$ ask, and how does SQL say it?

:::step{why="The left side is everybody."}
All passengers.
:::

:::step{why="The right side is taken away."}
Those who wait somewhere.
:::

:::answer
**Who is on no waiting list?** `SELECT pid FROM passenger EXCEPT SELECT pid FROM booking WHERE status = 'WL'`
:::
::::

**Spot it:** the question stands in one language and the options in another.

:::trick{#trick-one-word title="First look for not and every" depth="quick"}
Before you read anything else, look for the hard word. $-$, $\neg$, `NOT`, `EXCEPT`: “not”. $\div$, $\forall$, two `NOT`: “every”. Cross out the options with another word.

- **Works when:** the options differ in kind.
- **Fails when:** all have the same word. Then compare the tie and the condition.
- **Example:** The question has $\div$. An option with one `EXISTS` and no `NOT` says “some”: out.
:::

::::example{#ex-sigma view="row" level="easy" title="σ is not SELECT" adds="the name selection misleads" depth="quick"}
Which clause of SQL is the selection $\sigma$, and which is the projection $\pi$?

:::step{why="σ chooses rows by a condition."}
That is `WHERE`.
:::

:::answer
**`WHERE` is σ, `SELECT` is π.** The word `SELECT` belongs to the other sign.
:::

:::machine{#fig-ex-sigma spec="sql-06-l-ex-sigma" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="medium" title="The column is gone" adds="the order of σ and π" depth="quick"}
Is $\sigma_{city = \text{'Delhi'}}(\pi_{name}(passenger))$ the same as $\pi_{name}(\sigma_{city = \text{'Delhi'}}(passenger))$?

:::step{why="After π only name is left."}
$\sigma$ asks for a `city` that is not there.
:::

:::answer
**No, the first one is not allowed.** Nor is `SELECT * FROM (SELECT name FROM passenger) x WHERE city = 'Delhi'`: column "city" does not exist.
:::
::::

::::example{#ex-arrow view="row" level="gate" title="An arrow in SQL" adds="∀ with ⇒ turns into NOT EXISTS" depth="quick"}
Write $\{p.pid \mid p \in passenger \wedge \forall b \in booking\,(b.pid = p.pid \Rightarrow b.status = \text{'CNF'})\}$ in SQL. Is Zoya, who has no booking, in the answer?

:::step{why="∀ is ¬∃¬. The opposite of “if own, then CNF” is “own and not CNF”."}
`NOT EXISTS (… b.pid = p.pid AND b.status <> 'CNF')`
:::

:::answer
**Yes, Zoya is in it.** No booking of hers breaks the rule.
:::

:::machine{#fig-ex-arrow spec="sql-06-l-ex-arrow" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-07-q04" view="row" title="Which NOT EXISTS is it?" depth="quick"}
:::
:::solve{id="nx-sql-06-07-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-07-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-06-07-s05" view="row" depth="quick"}
:::

## Can a row come twice?

**Picture it:** a teacher calls everybody who has handed in homework. Reading the pile, the teacher calls Asha three times. Going through the class list, each name is called once.

:::machine{#fig-join spec="sql-06-l-join" depth="quick"}
:::

**Rule:** no row comes twice if the `SELECT` shows a **key of every table** in `FROM`. Else write `DISTINCT` to get the set of algebra.

- `UNION`, `INTERSECT` and `EXCEPT` remove repeats by themselves. With `ALL` they do not.
- `IN` and `EXISTS` never repeat a row of the outer table.

::::example{#ex-twice-walk level="medium" title="Is DISTINCT needed?" depth="quick"}
`SELECT p.pid, b.train_no FROM passenger p JOIN booking b ON b.pid = p.pid`: is this always the set $\pi_{pid, train\_no}(passenger \bowtie booking)$?

:::step{why="The key of passenger is shown. What is the key of booking?"}
`pnr`, and it is not shown.
:::

:::step{why="So look for two bookings with the same pid and train."}
Asha can book 29101 for two days.
:::

:::answer
**No.** It needs `DISTINCT`, although these rows happen to have no repeat.
:::
::::

**Spot it:** “how many rows”, “always the same result”, a `SELECT` without a key, or `ALL`.

:::trick{#trick-key-shown title="Look for the keys" depth="quick"}
Underline the keys in the `SELECT` list. Is one of the `FROM` tables without an underlined key? Then build two rows of it that look the same.

- **Works when:** you must prove that two queries are **not** the same.
- **Fails when:** the join leads to a key. Each booking has one passenger, so with `pnr` shown the key of `passenger` is not needed.
- **Example:** `SELECT city FROM passenger`: two people in one city.
:::

::::example{#ex-key view="row" level="easy" title="The key is there" adds="when DISTINCT does nothing" depth="quick"}
Is `SELECT pid, city FROM passenger` equal to $\pi_{pid, city}(passenger)$?

:::step{why="pid is the primary key, so no two rows are equal."}
Nothing could come twice.
:::

:::answer
**Yes, always.** `DISTINCT` would only cost time.
:::
::::

::::example{#ex-union view="row" level="medium" title="∪ and UNION ALL" adds="set operators in both worlds" depth="quick"}
$r = \{1, 2, 3\}$ and $s = \{2, 3, 4\}$. How many rows have $r \cup s$, `UNION` and `UNION ALL`?

:::step{why="2 and 3 stand in both."}
As a set there are 4 values.
:::

:::answer
**4, 4 and 6.**
:::

:::machine{#fig-ex-union spec="sql-06-l-ex-union" depth="quick"}
:::
::::

::::example{#ex-product view="row" level="gate" title="A table that nobody asked" adds="a second table in FROM multiplies, or empties" depth="quick"}
`SELECT DISTINCT r.a FROM r, s`: is this always $\pi_{a}(r)$?

:::step{why="Every a meets every row of s, and DISTINCT brings it back to one."}
It looks like yes.
:::

:::step{why="Now let s be empty."}
There is no pair, so there is no row.
:::

:::answer
**Only if s has at least one row.** GATE asks for exactly this condition.
:::

:::machine{#fig-ex-product spec="sql-06-l-ex-product" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-07-q01" view="row" title="π and σ in SQL" depth="quick"}
:::
:::practice{id="nx-sql-06-07-q02" view="row" title="How many rows too many?" depth="quick"}
:::
:::practice{id="nx-sql-06-07-q05" view="row" title="A sum over rows or over a set" depth="quick"}
:::
:::practice{id="nx-sql-06-07-q06" view="row" title="Which one can repeat a row?" depth="quick"}
:::
:::solve{id="nx-sql-06-07-s01" view="row" depth="quick"}
:::

## Can a value be unknown?

**Picture it:** you sort letters into two piles, “for Delhi” and “not for Delhi”. One envelope has no address. It goes on neither pile, and in the evening one letter is missing.

:::machine{#fig-null spec="sql-06-l-null" depth="quick"}
:::

**Rule:** the laws of algebra assume that each test is true or false. With `NULL` there is a third answer, and `WHERE` keeps only “true”. `EXCEPT`, `UNION`, `DISTINCT` and `GROUP BY` treat two `NULL`s as equal.

::::example{#ex-null-walk level="medium" title="A law that breaks" depth="quick"}
$r(a)$ has the rows 5, 7 and `NULL`. In algebra $r - \sigma_{a = 5}(r) = \sigma_{a \ne 5}(r)$. And in SQL?

:::step{why="EXCEPT takes the 5 away and keeps the rest."}
7 and `NULL`.
:::

:::step{why="WHERE a <> 5 is unknown for NULL."}
Only 7.
:::

:::answer
**Not the same: 2 rows against 1.**
:::
::::

**Spot it:** “for **every** table”, “always the same”, and a column that is no key and not `NOT NULL`.

:::trick{#trick-three-tests title="Three small tables" depth="quick"}
Are two queries the same? Try them on three tables: one with a **repeated** row, one with a **`NULL`**, one that is **empty**.

- **Works when:** you want to show that they differ. One table is enough for that.
- **Fails when:** all three give the same. That is a good sign, but no proof.
- **Example:** `NOT IN` against `EXCEPT`: a `NULL` in the inner table tells them apart.
:::

::::example{#ex-neither view="row" level="easy" title="Neither here nor there" adds="WHERE keeps only true" depth="quick"}
$t(a)$ holds 1, 2 and `NULL`. How many rows have `a = 1`, `a <> 1`, and both together with `OR`?

:::step{why="For NULL both tests are unknown."}
1 row, 1 row.
:::

:::answer
**1, 1 and 2.** The third row is lost.
:::
::::

::::example{#ex-return view="row" level="medium" title="Minus, written with NOT IN" adds="one NULL empties the answer" depth="quick"}
Which trains are nobody’s way back? $\pi_{train\_no}(train) - \pi_{return\_no}(train)$. Two trains have `return_no` = `NULL`. What do `NOT IN` and `EXCEPT` give?

:::step{why="NOT IN compares with the NULLs too: unknown."}
No test is true.
:::

:::answer
**`NOT IN` gives nothing, `EXCEPT` gives 29311 and 29417.**
:::

:::machine{#fig-ex-return spec="sql-06-l-ex-return" depth="quick"}
:::
::::

::::example{#ex-self view="row" level="gate" title="Joined to itself" adds="NULL does not meet itself" depth="quick"}
In algebra $t \bowtie t = t$. $t(a, b)$ has the rows (1, 2) and (3, `NULL`). How many rows has the natural join of $t$ with itself in SQL?

:::step{why="All common columns must be equal: a and b."}
(1, 2) meets itself.
:::

:::step{why="NULL = NULL is unknown."}
(3, `NULL`) finds nobody.
:::

:::answer
**1 row.**
:::

:::machine{#fig-ex-self spec="sql-06-l-ex-self" depth="quick"}
:::
::::

:::practice{id="nx-sql-06-07-q03" view="row" title="Three statements about NULL" depth="quick"}
:::
:::solve{id="nx-sql-06-07-s03" view="row" depth="quick"}
:::

:::summary{#summary}
- $\sigma$ is `WHERE`, $\pi$ is `SELECT DISTINCT`, $\bowtie$ is `JOIN`.
- $\exists$ is `EXISTS`. $-$ and $\neg\exists$ are `NOT EXISTS`. $\div$ and $\forall$ need two.
- Behind $\Rightarrow$: turn it round, and ask that there is none.
- Algebra and calculus give sets. `SELECT` keeps repeats, unless a key of each table is shown.
- A second table in `FROM` multiplies the rows. An empty one takes all of them.
- `WHERE` loses `NULL`, `EXCEPT` keeps it, `NOT IN` breaks on it.
- Are two queries the same? Test a repeat, a `NULL` and an empty table.
:::
