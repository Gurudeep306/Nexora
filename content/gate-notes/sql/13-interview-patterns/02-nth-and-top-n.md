---
id: nth-and-top-n
subject: sql
chapter: interview-patterns
title: The Nth highest, the top N of each group
order: 2
prerequisites: [how-to-attack]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.6 (LIMIT and OFFSET), 9.22 (Window Functions) and the page SELECT (LIMIT clause)."
updated: "2026-12-28"
---

A company gives a second prize for the second highest score. Mina has 90, Neel has 90, Omar has 70. The clerk sorts the list and takes the second line: Neel. Omar's friends say it is Omar. **Who gets the second prize?**

It is the most asked SQL question of all, and most people answer it before they have understood it.

:::why{#why}
- **The problem:** “Give the second highest salary.” It sounds like one line of SQL.
- **The obvious way:** Sort by salary, pass over the first row, take the next one.
- **Where it hurts:** Two people share the first place. Then the second **row** still holds the highest **value**, and the answer is wrong. On the test data nobody had equal salaries, so nobody saw it.
- **The idea:** Decide first what is counted: rows, people or different values. Each has its own function. The words of the question tell you which.
:::

:::terms{#terms}
- **Tie:** Two rows with the same value.
- **`ROW_NUMBER`:** 1, 2, 3, 4. Every row gets its own number, also in a tie.
- **`RANK`:** 1, 1, 3, 4. Equal rows share a number, and a gap follows, as in sports.
- **`DENSE_RANK`:** 1, 1, 2, 3. Equal rows share a number, and no gap follows. It numbers the **values**.
- **`OFFSET n`:** Pass over the first n rows of the sorted answer.
:::

## Second row, or second value?

Here are the scores of the story, with all three numbers beside each row.

:::machine{#fig-three spec="sql-13-nth-three" depth="quick"}
:::

- The second **row** is Neel with 90. The second **value** is 70.
- `RANK` has no number 2 here at all. Asking for `rank = 2` gives an empty answer.
- “The second highest salary” nearly always means the second **value**. Say this to the interviewer, and wait for a nod.

:::world{#world}
- **Leaderboards:** Two players with equal points share a place. A game that gives one of them the lower place gets complaints.
- **Shops:** “The three best sellers of each category” fills the front page.
- **Admissions:** A cut-off list takes everybody who has the mark of the last seat, or needs a second rule for the tie.
- **When not to use it:** For the single highest value, `max` is enough. Do not write a window for it.
:::

## The Nth highest value

**Picture it:** the salaries stand on a staircase. People who earn the same stand on one step. “Second highest” asks for the second **step**, however crowded the first one is.

- First make one step out of equal values: `DISTINCT`, or `DENSE_RANK`.
- Then count steps from the top.

:::machine{#fig-steps spec="sql-13-nth-steps" depth="quick"}
:::

**Rule:** the Nth highest value is `SELECT DISTINCT v … ORDER BY v DESC LIMIT 1 OFFSET N - 1`. When people are asked, use `DENSE_RANK` and keep the number N.

Five ways, and what each is good for:

| Way | Good | Watch out |
|---|---|---|
| `max` below the `max` | no `LIMIT` needed | only for the second |
| `DISTINCT`, `LIMIT 1 OFFSET N - 1` | short, any N | no row when there is no Nth value |
| `DENSE_RANK() … = N` | gives the people too | needs an outer query |
| count the larger values: `N - 1` of them | plain SQL, no window | slow on big tables |
| `FETCH … WITH TIES` | top N **people** with ties | not for “exactly the Nth” |

::::example{#ex-second level="easy" title="The second highest salary" depth="quick"}
Print the second highest salary of `emp`.

:::step{why="One row of the answer is one value, not one person."}
“Second highest salary” asks for a value, so equal salaries count once.
:::

:::step{why="The largest value below the largest value is the second one."}
`SELECT max(salary) FROM emp WHERE salary < (SELECT max(salary) FROM emp)`
:::

:::step{why="Test: what if everybody earns the same?"}
Then no salary is below the maximum. `max` of no rows is `NULL`: one row, no value.
:::

:::answer
**180000.** With `DISTINCT … OFFSET 1` the value is the same, but in the test it gives no row in place of `NULL`.
:::
::::

**Spot it:** “second highest”, “third largest”, “Nth salary”, “runner-up”. One value for the whole table.

:::trick{#trick-n-minus-one title="N − 1 values stand above it" depth="quick"}
The Nth highest value has exactly N − 1 different values above it. Write this sentence as it is: `WHERE N - 1 = (SELECT count(DISTINCT x.salary) FROM emp x WHERE x.salary > e.salary)`.

- **Works when:** windows and `LIMIT` are forbidden, a favourite condition.
- **Fails when:** you forget `DISTINCT`. Then you count people, as `RANK` does.
- **Example:** 90, 90, 70: above 70 stands one value, so 70 is the second.
:::

::::example{#ex-null-or-none view="row" level="easy" title="When there is no second value" adds="a query as a value turns no row into NULL" depth="quick"}
“If there is no second highest salary, print `NULL`.” Everybody earns 50000. `SELECT DISTINCT … LIMIT 1 OFFSET 1` gives no row. How do you get a `NULL`?

:::step{why="A subquery in the place of a value must give a value. Without a row it gives NULL."}
Put the whole query in brackets behind a `SELECT`: `SELECT (SELECT DISTINCT salary … OFFSET 1) AS second`.
:::

:::answer
**One row with `NULL`.** The brackets make the difference.
:::

:::machine{#fig-ex-null spec="sql-13-nth-null" depth="quick"}
:::
::::

::::example{#ex-people view="row" level="medium" title="Who earns the 5th highest salary?" adds="people of one value, so the number must stand beside each row" depth="quick"}
Values: 250, 180, 170, 160, **120**, 90, … (in thousands). Print the names.

:::step{why="Names are asked, so rows must stay. The number goes beside them."}
`dense_rank() OVER (ORDER BY salary DESC) AS place`
:::

:::step{why="WHERE runs before windows are worked out, so it cannot see place."}
Put it into an inner query, and filter outside: `WHERE place = 5`.
:::

:::answer
**Dev and Esha.** With `row_number` only one of them would come, by chance.
:::

:::machine{#fig-ex-people spec="sql-13-nth-people" depth="quick"}
:::
::::

::::example{#ex-correlated view="row" level="gate" title="Without LIMIT and without a window" adds="reading a counting subquery backwards: how many are above?" depth="quick"}
What does this give for the salaries 90, 90, 70, 50? `SELECT name FROM e WHERE 2 > (SELECT count(DISTINCT x.salary) FROM e x WHERE x.salary > e.salary)`

:::step{why="For each row count the different values above it."}
90 → 0, 90 → 0, 70 → 1, 50 → 2.
:::

:::step{why="Fewer than 2 values above means place 1 or 2."}
90, 90 and 70 pass.
:::

:::answer
**Three people:** everybody with one of the two highest values. With `2 =` in place of `2 >` it is the third value: 50.
:::

:::machine{#fig-ex-corr spec="sql-13-nth-corr" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-02-q01" view="row" title="What does OFFSET 1 print?" depth="quick"}
:::
:::practice{id="nx-sql-13-02-q02" view="row" title="Which queries give the second value?" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s03" view="row" depth="quick"}
:::

## The top N of each group

**Picture it:** a school sports day gives medals in every class, not only in the whole school. The numbering must start again at 1 for each class.

- `LIMIT 2` cuts the whole answer once. It cannot cut each department.
- `PARTITION BY` starts the numbers again in each part. Then a filter keeps the small numbers.

:::machine{#fig-groups spec="sql-13-nth-groups" depth="quick"}
:::

**Rule:** number the rows with `PARTITION BY` the group and `ORDER BY` the value, in an inner query. Outside, keep `place <= N`.

Which function? Let the tie decide:

- “The two highest **salaries** of each department”: values, so `DENSE_RANK`.
- “**Exactly** two people”: `ROW_NUMBER`, with a second key such as `emp_id`, so that the result is not chance.
- “Places as in sports”: `RANK`.

::::example{#ex-top level="medium" title="The best paid of each department" depth="quick"}
For each department print the name of everybody with the highest salary in it.

:::step{why="“Everybody with” means that ties stay."}
`RANK` and `DENSE_RANK` are the same for place 1. Take either.
:::

:::step{why="The numbers must begin again in each department."}
`rank() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS place`
:::

:::step{why="Jai has no department. PARTITION BY puts NULL into a part of its own."}
Join `dept`, or write `WHERE dept_id IS NOT NULL`, if only real departments are asked.
:::

:::answer
**Anita, Gita and Hari.** Legal has no people, so it has no row.
:::
::::

**Spot it:** “top 3 **in each**”, “the best of every”, “per category the …”. A number N and a word for a group.

:::trick{#trick-pick title="Read the tie from the noun" depth="quick"}
What follows the number? “Top 3 **salaries**” → `DENSE_RANK`. “3 **employees**” → `ROW_NUMBER`. “**Rank** 1 to 3” → `RANK`.

- **Works when:** the noun is clear.
- **Fails when:** it says “top 3 earners”. That can be both: ask what happens in a tie.
- **Example:** 90, 90, 70, 50 and N = 2: `DENSE_RANK` gives 3 rows, `ROW_NUMBER` and `RANK` give 2.
:::

::::example{#ex-why-inner view="row" level="easy" title="Why the inner query is needed" adds="a window does not exist yet when WHERE runs" depth="quick"}
`SELECT name FROM emp WHERE rank() OVER (ORDER BY salary DESC) = 1` is refused. Why?

:::step{why="WHERE chooses rows before anything is numbered."}
The number depends on which rows are left, so it can only be made after `WHERE`.
:::

:::answer
PostgreSQL says that **window functions are not allowed in WHERE**. Number inside, filter outside. Some databases have `QUALIFY` for this, PostgreSQL 19 has not.
:::
::::

::::example{#ex-lateral view="row" level="medium" title="Another way: ask for each group" adds="LATERAL runs a small LIMIT query for every group" depth="quick"}
“The best paid person of each department, and also the departments without people.”

:::step{why="LATERAL lets the inner query use the row on the left."}
For each department: its people, sorted, `LIMIT 1`.
:::

:::step{why="LEFT JOIN keeps a department when the small query finds nobody."}
`dept d LEFT JOIN LATERAL (… LIMIT 1) t ON true`
:::

:::answer
**4 rows**, Legal with `NULL`. With an index on `(dept_id, salary)` this can be fast, because only the first row of each department is read.
:::

:::machine{#fig-ex-lateral spec="sql-13-nth-lateral" depth="quick"}
:::
::::

::::example{#ex-ties view="row" level="gate" title="How many rows come out?" adds="the three functions give three different numbers of rows" depth="quick"}
One group has the values 9, 9, 8, 8, 7. The filter is `<= 2`. How many rows with each function?

:::step{why="Write the three numberings under the values."}
`ROW_NUMBER` 1 2 3 4 5, `RANK` 1 1 3 3 5, `DENSE_RANK` 1 1 2 2 3.
:::

:::answer
**2, 2 and 4 rows.** Only `DENSE_RANK` lets the second value in.
:::

:::machine{#fig-ex-ties spec="sql-13-nth-ties" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-02-q03" view="row" title="Count the rows of a top 2" depth="quick"}
:::
:::practice{id="nx-sql-13-02-q04" view="row" title="Which function fits the sentence?" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s06" view="row" depth="quick"}
:::

## More than the manager, more than the group

**Picture it:** in the high jump of a school, each class has its own bar. You are not compared with the whole school, but with the bar of **your** class. So the bar must first be put beside you.

- “More than the manager”: the bar is a value in **another row** of the same table. A self join brings it.
- “More than the average of the group”: the bar is made from **many rows**. A window or a small table brings it.

:::machine{#fig-bar spec="sql-13-nth-bar" depth="quick"}
:::

**Rule:** bring each row's own bar into the row, then compare with a simple `WHERE`. A row without a bar (no manager) drops out, because a comparison with `NULL` is not true.

::::example{#ex-manager level="easy" title="More than their own manager" depth="quick"}
Print the names of the people who earn more than their manager.

:::step{why="The table is used in two roles, so it gets two names."}
`emp e` is the person, `emp m` is the manager.
:::

:::step{why="The manager_id of the person names the row of the manager."}
Bridge: `m.emp_id = e.manager_id`. Turning it round is the most common mistake here.
:::

:::step{why="Now both salaries stand in one row."}
`WHERE e.salary > m.salary`
:::

:::answer
**Gita**, with 170000 against 160000 of Chitra.
:::
::::

**Spot it:** “more than **their** manager”, “above the average **of their** department”, “longer than the previous one”. The word “their” says that each row has its own bar.

:::trick{#trick-roles title="Name the two roles" depth="quick"}
Before a self join write `e` = the person, `m` = the manager, and read the bridge aloud: “the key of m equals the pointer in e”.

- **Works when:** a row points to another row of the same table.
- **Fails when:** the bar comes from many rows. Then a self join repeats the person, and a window is right.
- **Example:** `ON m.emp_id = e.manager_id`, never `e.emp_id = m.manager_id`.
:::

::::example{#ex-turned view="row" level="easy" title="The bridge the wrong way round" adds="a turned bridge gives sensible names with the wrong meaning" depth="quick"}
Somebody writes `ON e.emp_id = m.manager_id` and keeps `e.salary > m.salary`. What does the query find now?

:::step{why="Now the row m points to e, so e is the boss."}
It finds bosses who earn more than somebody under them, once for each such person.
:::

:::answer
**8 rows**, with Anita 4 times. The names look sensible, so test it with a person you know.
:::

:::machine{#fig-ex-turned spec="sql-13-nth-turned" depth="quick"}
:::
::::

::::example{#ex-group-bar view="row" level="medium" title="A bar for each group, without losing rows" adds="a window puts the bar of the group beside each row at once" depth="quick"}
“Who earns less than half of the highest salary in their own department?”

:::step{why="max OVER keeps every row and writes the bar beside it."}
`max(salary) OVER (PARTITION BY dept_id) AS top`
:::

:::step{why="2 × salary avoids a division of whole numbers."}
Outside: `WHERE 2 * salary < top`.
:::

:::answer
**Dev and Esha** (120000 of 250000). Farhan has 90000 of 170000, which is just over half.
:::

:::machine{#fig-ex-group spec="sql-13-nth-group-bar" depth="quick"}
:::
::::

::::example{#ex-everybody view="row" level="gate" title="More than everybody in Sales" adds="“more than all” and “more than any” are two different bars" depth="quick"}
Who earns more than **all** people in Sales, and who earns more than **any one** of them? Sales: 160, 90, 170 thousand.

:::step{why="More than all: the bar is the highest value."}
`> (SELECT max(salary) …)`: above 170.
:::

:::step{why="More than any one: the bar is the lowest value."}
`> (SELECT min(salary) …)`: above 90.
:::

:::answer
More than all: **Anita, Bala**. More than any one: 6 people. If Sales is empty, `> ALL` is true for everybody, but `> max` for nobody.
:::
::::

:::practice{id="nx-sql-13-02-q05" view="row" title="Which bridge is right?" depth="quick"}
:::
:::practice{id="nx-sql-13-02-q06" view="row" title="A person without a manager" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-02-s08" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- First ask: is a value asked, or people? What happens in a tie?
- Nth value: `DISTINCT`, sort down, `OFFSET N - 1`. In brackets behind `SELECT` it gives `NULL` when there is none.
- `ROW_NUMBER` 1 2 3 4, `RANK` 1 1 3 4, `DENSE_RANK` 1 1 2 3.
- Top N of each group: `PARTITION BY`, number inside, filter outside.
- Exactly N people need a second key in `ORDER BY`.
- “Their manager”, “their average”: put each row's own bar beside it, then compare.
:::
