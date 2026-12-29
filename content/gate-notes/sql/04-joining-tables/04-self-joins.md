---
id: self-joins
subject: sql
chapter: joining-tables
title: A table joined to itself
order: 4
prerequisites: [outer-joins]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 2.6 (Joins Between Tables) and 7.2.1 (The FROM Clause, table aliases)."
updated: "2026-12-29"
---

You book the 06:10 train to Jaipur and ask: “And when does its return train leave?” The clerk looks into `train`. The row of your train says `return_no = 29102`. No time, only a number. **The time is in the same table, in another row.**

Scope: **GATE 2027**, and the most asked interview question of all: “who earns more than the manager?”

:::why{#why}
- **The problem:** `WHERE` looks at one row at a time. Here the question is about two rows of one table.
- **The obvious way:** Read the number, then ask a second query for that number.
- **Where it hurts:** For six trains that is six more queries, and for a big table a million.
- **The idea:** Act as if you had the table twice. Give each copy a name, and join the copies like any two tables.
:::

:::terms{#terms}
- **Self join:** A table joined to itself. It is an ordinary join, without a keyword of its own.
- **Alias:** The short name of a copy, such as `t` in `train t`. Here it is a must.
- **Role:** What a copy stands for in the question: the train, or the return train.
:::

## Two copies on the table

:::machine{#fig-hand spec="sql-04-s-hand" depth="quick"}
:::

1. Lay the list on the table twice.
2. Read the number in the left one, find it in the right one.
3. Write both rows in one line.

:::sql{#sql-first db="railway" title="Each train and its return train"}
```sql
SELECT t.train_no, t.departs,
       b.train_no AS back,
       b.departs AS back_at
FROM train t
JOIN train b
  ON b.train_no = t.return_no
ORDER BY t.train_no;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Forget that it is one table. Say “the trains” and “the return trains”, and name the copies after these roles. Then it is a join of two tables, as you know it.
:::

:::world{#world}
- **A company:** Employee and manager are both rows of `emp`.
- **A shop:** Two products that were bought in the same order.
- **A social site:** A follows B and B follows A: two rows of one table that mirror each other.
- **When not to:** To compare two **columns** of one row you need no join: `WHERE from_code = to_code`.
:::

## Employee and manager

**Picture it:** you want to go up in a building with one ladder. You climb one floor, pull the ladder up, and climb again. Each join is one floor.

- `e` is the employee, `m` the manager. Both are rows of `emp`.
- For the manager of the manager, read the table a third time.

:::machine{#fig-climb spec="sql-04-e-climb" depth="quick"}
:::

**Rule:** the pointing column belongs to the copy that asks, the key to the copy that answers: `m.emp_id = e.manager_id`.

::::example{#ex-more level="medium" title="Who earns more than the manager?" depth="quick"}
`emp(emp_id, name, manager_id, salary, …)`.

:::step{why="Two salaries are compared, and they stand in two rows. So two copies."}
`FROM emp e JOIN emp m`
:::

:::step{why="Put each employee beside the own manager, not beside everybody."}
`ON m.emp_id = e.manager_id`
:::

:::step{why="Now both salaries stand in one row, and WHERE can compare them."}
`WHERE e.salary > m.salary`
:::

:::answer
**Gita**, with 170000 against 160000 of Chitra. Anita has no manager and falls out in the join, which is right here: there is nobody to compare with.
:::
::::

**Spot it:** a column that names a row of its own table: `manager_id`, `parent_id`, `return_no`.

:::trick{#trick-aloud title="Read ON with “my”" depth="quick"}
Read the condition as the asking copy: “**my** manager's number is **that** person's number.” If the sentence is odd, the roles are exchanged.

- **Works when:** a key and a column that points at it are compared.
- **Fails when:** two rows are only alike, as in “same manager”. There both sides use the same column.
- **Example:** `m.manager_id = e.emp_id` says “that person's manager is me”: `m` is below `e`.
:::

::::example{#ex-head view="row" level="easy" title="Also those at the top" adds="LEFT JOIN keeps the rows that point at nobody" depth="quick"}
Print every teacher with the name of the head, if there is one.

:::step{why="Every teacher is asked for, so the asking copy is kept."}
`teacher t LEFT JOIN teacher h ON h.teacher_id = t.head_id`
:::

:::answer
**5 rows.** Arun and Kabir have Meera as head. Meera, Leela and John have `NULL`.
:::

:::machine{#fig-ex-head spec="sql-04-e-ex-head" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="medium" title="The roles exchanged" adds="the wrong ON runs, and even gives the same number of rows" depth="quick"}
What do you get with `ON h.head_id = t.teacher_id`?

:::step{why="Read it aloud: the head of h is t."}
So `h` is the teacher below, and `t` the head.
:::

:::answer
**The same pairs, under the wrong headings.** The list says that Meera is under Arun. No error, no missing row: only reading helps.
:::

:::machine{#fig-ex-turn spec="sql-04-e-ex-turn" depth="quick"}
:::
::::

::::example{#ex-other view="row" level="gate" title="A manager from another department" adds="a comparison between the copies can be unknown" depth="quick"}
`WHERE e.dept_id <> m.dept_id` on the company. Jai has no department, and Anita as manager. Is Jai printed?

:::step{why="Go through the employees whose department differs."}
Chitra (20) and Hari (30) are under Anita (10).
:::

:::step{why="NULL <> 10 is not known."}
`WHERE` lets only true pass.
:::

:::answer
**No, only Chitra and Hari.** If Jai should count as different, write `e.dept_id IS DISTINCT FROM m.dept_id`.
:::
::::

:::practice{id="nx-sql-04-04-q01" view="row" title="The mother's name" depth="quick"}
:::
:::practice{id="nx-sql-04-04-q02" view="row" title="Two steps up" depth="quick"}
:::
:::practice{id="nx-sql-04-04-q06" view="row" title="Without an alias" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s03" view="row" depth="quick"}
:::

## Pairs of rows

**Picture it:** at a party everybody shakes hands with everybody. Nobody shakes their own hand, and “Asha with Ravi” is the same handshake as “Ravi with Asha”.

- Joining on an equal value pairs everybody with everybody, also with themselves.
- `a.pid < b.pid` keeps each handshake once.

:::machine{#fig-pairs spec="sql-04-p-pairs" depth="quick"}
:::

**Rule:** for $n$ rows with an equal value, `=` alone gives $n^2$ rows, with `<>` on the key it is $n(n-1)$, and with `<` it is $\frac{n(n-1)}{2}$.

::::example{#ex-count-pairs level="medium" title="Count the pairs" depth="quick"}
A table has five rows from Delhi and two from Pune. How many pairs from one city are there, each counted once?

:::step{why="Rows from different cities never meet, so count each city for itself."}
Delhi: $n = 5$. Pune: $n = 2$.
:::

:::step{why="Each of the 5 meets 4 others, and every handshake is seen from both sides."}
$\frac{5 \cdot 4}{2} = 10$ and $\frac{2 \cdot 1}{2} = 1$.
:::

:::answer
**11 rows.** With `<>` there are 22, and with `=` alone $25 + 4 = 29$.
:::
::::

**Spot it:** “pairs of”, “two different … with the same”, “also has”.

:::trick{#trick-smaller title="Smaller, not different" depth="quick"}
Compare the **keys** of the two copies with `<`. This removes the rows with themselves and the mirrored ones in one step.

- **Works when:** both places of the pair mean the same, as in “two passengers”.
- **Fails when:** the places have roles, as in “A earns more than B”. There a `<` on the key throws out real answers.
- **Example:** never use the name: of two people called Ravi neither name is smaller.
:::

::::example{#ex-ne view="row" level="easy" title="Different, or smaller?" adds="the two signs side by side on three rows" depth="quick"}
Three teachers are in Computer Science. How many rows with `<>`, how many with `<`?

:::step{why="Each of the three meets two others."}
$3 \times 2 = 6$ rows with `<>`.
:::

:::answer
**6 and 3.** Leela and John are alone in their departments and form no pair.
:::

:::machine{#fig-ex-ne spec="sql-04-p-ex-ne" depth="quick"}
:::
::::

::::example{#ex-name view="row" level="medium" title="Find the double names" adds="a pair can show an error in the data" depth="quick"}
Which names appear twice in `passenger`? Print both numbers.

:::step{why="Equal in one column, different in the key."}
`ON b.name = a.name AND a.pid < b.pid`
:::

:::answer
**Ravi Kumar, 2 and 6.** Without the second condition everybody is in the list, paired with themselves.
:::

:::machine{#fig-ex-name spec="sql-04-p-ex-name" depth="quick"}
:::
::::

::::example{#ex-max view="row" level="gate" title="The largest, without max" adds="a self join with > and IS NULL finds the best" depth="quick"}
Print who earns most. Only joins are allowed.

:::step{why="Who earns most is the one above whom there is nobody."}
Look for partners who earn more: `ON b.salary > a.salary`.
:::

:::step{why="Gita finds none. LEFT JOIN keeps this row and writes NULL."}
`WHERE b.name IS NULL`
:::

:::answer
**Gita, 170.** If two share the first place, both are printed. The others find 1, 2 and 3 partners: their place minus one.
:::

:::machine{#fig-ex-max spec="sql-04-p-ex-max" depth="quick"}
:::
::::

:::practice{id="nx-sql-04-04-q03" view="row" title="Pairs, and a NULL" depth="quick"}
:::
:::practice{id="nx-sql-04-04-q04" view="row" title="Everybody who is better" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s06" view="row" depth="quick"}
:::

## Chains: from A over B to C

**Picture it:** no train goes where you want, so you change. The second train must start **where the first one ends**.

- A row (from, to) is an arrow. Two arrows that touch make a way.
- The end of the first copy is compared with the beginning of the second.

:::machine{#fig-ways spec="sql-04-c-ways" depth="quick"}
:::

**Rule:** `ON t2.from_code = t1.to_code`. At each place in the middle the number of ways is **arrows in × arrows out**.

::::example{#ex-change level="medium" title="Delhi to Ahmedabad with a change" depth="quick"}
Which two trains bring you from `NDLS` to `ADI`, if the direct one is full?

:::step{why="Two trains, so two rows of train. The change links them."}
`train t1 JOIN train t2 ON t2.from_code = t1.to_code`
:::

:::step{why="The beginning belongs to the first train, the end to the second."}
`WHERE t1.from_code = 'NDLS' AND t2.to_code = 'ADI'`
:::

:::step{why="Follow the arrows by hand to check."}
From Delhi to Jaipur, Ahmedabad or Mumbai. Only from Mumbai does a train go on to Ahmedabad.
:::

:::answer
**Western Night, then Konkan Superfast**, with a change in Mumbai.
:::
::::

**Spot it:** “with one stop”, “friend of a friend”, “needs indirectly”, or a view that joins `R` with itself.

:::trick{#trick-inout title="Tally the middle values" depth="quick"}
Write down only values that stand in **both** columns. For each, multiply how often it stands on the right by how often it stands on the left. Add up.

- **Works when:** the number of rows is asked.
- **Fails when:** `DISTINCT` is written. Two middles can give the same ends.
- **Example:** (1,2), (3,2), (2,5): 2 comes in twice and goes out once, so 2 rows.
:::

::::example{#ex-need view="row" level="easy" title="Two courses before" adds="the arrow can mean “needs” instead of “goes to”" depth="quick"}
`prereq(course_id, needs_id)`: which course is needed two steps before which?

:::step{why="What I need is itself a course that needs something."}
`p2.course_id = p1.needs_id`
:::

:::answer
**One row:** C6 needs C5, and C5 needs C4. So Robotics needs Circuits two steps before.
:::

:::machine{#fig-ex-need spec="sql-04-c-ex-need" depth="quick"}
:::
::::

::::example{#ex-back view="row" level="medium" title="Not straight back" adds="a chain may end where it began, unless you forbid it" depth="quick"}
Delhi to Jaipur and back is also “one change”. How do you leave it out?

:::step{why="The end of the way must not be its beginning."}
`WHERE t2.to_code <> t1.from_code`
:::

:::answer
**6 ways instead of 10.**
:::

:::machine{#fig-ex-back spec="sql-04-c-ex-back" depth="quick"}
:::
::::

::::example{#ex-new view="row" level="gate" title="New rows, new ways" adds="a new row can be the first step or the second" depth="quick"}
`R` holds (P, Q) and (Q, S). Now (S, T) and (T, Q) are added. Which rows are new in the join of `R` with itself?

:::step{why="As a second step, a new arrow continues one that ends at its beginning."}
(Q, S) + (S, T) gives (Q, T). (S, T) + (T, Q) gives (S, Q).
:::

:::step{why="As a first step, it is continued by one that starts at its end."}
(T, Q) + (Q, S) gives (T, S). (S, T) + (T, Q) is counted already.
:::

:::answer
**(Q, T), (S, Q) and (T, S).** A way of two new arrows comes once.
:::

:::machine{#fig-ex-new spec="sql-04-c-ex-new" depth="quick"}
:::
::::

:::pyq{id="cse-2002-b-65-b-i" view="row" title="The rows of the view" tests="fig-ways,trick-inout" depth="quick"}
:::
:::pyq{id="cse-2002-b-65-b-ii" view="row" title="Two rows are inserted" tests="fig-ways,ex-new" depth="quick"}
:::
:::practice{id="nx-sql-04-04-q05" view="row" title="Count the ways" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-04-s08" view="row" depth="quick"}
:::

:::summary{#summary}
- A question about two rows of one table: read the table twice, under two names.
- Name the copies after their roles, and read `ON` aloud with “my”.
- The pointing column belongs to the copy that asks: `m.emp_id = e.manager_id`.
- Pairs once: compare the keys with `<`, never the names.
- $n$ equal rows give $\frac{n(n-1)}{2}$ pairs.
- Chains: the end of the first is the beginning of the second. Count in × out.
- Who finds nobody better is the best: `LEFT JOIN … > …` and `IS NULL`.
:::
