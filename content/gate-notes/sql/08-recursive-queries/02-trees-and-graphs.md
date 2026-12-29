---
id: trees-and-graphs
subject: sql
chapter: recursive-queries
title: "Trees, levels and routes"
order: 2
prerequisites: [recursive-with]
pyq_topics: [db/sql]
est_minutes: 60
difficulty: advanced
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 7.8.2.1 (Search Order) and 7.8.2.2 (Cycle Detection)."
updated: "2026-12-29"
---

A manager leaves the company, and somebody asks: “Who was all under them?” The table knows for each person **one** name: the manager. Under a manager are other managers, and under those are people again.

The same picture is everywhere: folders in folders, comments under comments, stations joined by trains, screws in wheels in bicycles. One tool walks through all of them.

Scope: beyond the GATE syllabus. The tree of managers is a standard question in interviews. Routes and parts are the hard version of it.

:::why{#why}
- **The problem:** Print everybody who works under Anita, on every level.
- **The obvious way:** Join `emp` with itself: once for the people right below, once more for the next level.
- **Where it hurts:** You must know the number of levels before you write the query. And in a network of trains there is no last level: you can go round in a circle.
- **The idea:** One join is one step. Let the recursion repeat the step until it finds nobody new, and let each row remember what you need: the level, the way, the cost.
:::

:::terms{#terms}
- **Tree:** Everybody has at most one parent, and there are no circles.
- **Root, leaf:** The top without a parent; an end without children.
- **Level:** The number of steps from the start.
- **Graph:** Places and connections between them. Circles are allowed.
- **Cycle:** A way that comes back to a place it has visited.
- **Path:** The way itself, written down place by place.
:::

## One join, one step

Look at how far a self join reaches.

:::machine{#fig-hand spec="sql-08-tree-hand" depth="quick"}
:::

:::sql{#sql-first db="company" title="Everybody under Bala, Bala included"}
```sql
WITH RECURSIVE t AS (
  SELECT emp_id, name FROM emp
  WHERE name = 'Bala'
  UNION ALL
  SELECT e.emp_id, e.name
  FROM t JOIN emp e
    ON e.manager_id = t.emp_id
)
SELECT name FROM t;
```
:::

Change `Bala` to `Anita` and run it again. The query stays the same, however deep the tree is.

:::world{#world}
- **Folders:** “How large is this folder?” adds up everything below it.
- **Comments:** An answer to an answer is drawn further to the right. That is its level.
- **Maps:** The next train, and from there the next one, until you are there.
- **When not to use it:** For great networks and shortest ways over thousands of places, a program or a graph database is faster.
:::

## Everybody under a manager

**Picture it:** a message that is passed on. Anita tells her people. In the next round only those who have **just** heard it tell theirs.

:::machine{#fig-down spec="sql-08-tree-down" depth="quick"}
:::

**Rule:** start with one person. Down: `e.manager_id = t.emp_id`. Up: `e.emp_id = t.manager_id`. In a tree `UNION ALL` is right, because nobody can be reached twice.

::::example{#ex-rounds level="easy" title="Count the rounds" depth="quick"}
A tree has 4 levels, the root included. How many rounds find somebody, and how many run?

:::step{why="The start finds the root. Each round finds one more level."}
3 rounds find somebody.
:::

:::step{why="Only an empty round shows that it is over."}
One more round finds nothing.
:::

:::answer
**3 find somebody, 4 run.** The number of people does not matter, only the depth.
:::
::::

**Spot it:** “directly or indirectly”, “all levels below”, “the whole chain of managers”, “everything in this folder”.

:::trick{#trick-direction title="What do I have, what do I look for?" depth="quick"}
Say it aloud: “I have a person, and I look for those **whose manager is** this person.” The words give the join.

- **Works when:** you are not sure which way round the condition goes.
- **Fails when:** the table stores the children instead of the parent. Then read the columns again first.
- **Example:** down: `e.manager_id = t.emp_id`. Up: `e.emp_id = t.manager_id`.
:::

::::example{#ex-up view="row" level="easy" title="All managers of Dev" adds="walking up ends by itself at NULL" depth="quick"}
Print the chain of managers above Dev.

:::step{why="Carry the number of the manager, and look for the person with this number."}
`JOIN emp m ON m.emp_id = t.manager_id`
:::

:::answer
**Dev, Bala, Anita.** Anita’s `manager_id` is `NULL`, so the join finds nobody, and it stops.
:::

:::machine{#fig-ex-up spec="sql-08-tree-ex-up" depth="quick"}
:::
::::

::::example{#ex-count view="row" level="medium" title="How many people under each boss?" adds="every row remembers its start" depth="quick"}
One recursion should answer for **all** managers at once. How?

:::step{why="Start with every pair of boss and employee, not with one person."}
`SELECT manager_id AS boss, emp_id FROM emp`
:::

:::step{why="Going down, the employee changes. The boss stays."}
`SELECT t.boss, e.emp_id …`
:::

:::answer
**Then `GROUP BY boss` and count.** The figure follows only one branch below Anita, so that the table stays small.
:::

:::machine{#fig-ex-count spec="sql-08-tree-ex-count" depth="quick"}
:::
::::

::::example{#ex-nobody view="row" level="gate" title="What does the empty start give?" adds="no start row means no round at all" depth="quick"}
Somebody writes `WHERE manager_id = NULL` in the start, to find the head of the company. What is the output?

:::step{why="NULL = NULL is not true, it is not known."}
The start finds no row.
:::

:::step{why="The working table is empty from the beginning."}
The rule has nothing to read.
:::

:::answer
**No rows, and no error.** Write `manager_id IS NULL`.
:::
::::

:::practice{id="nx-sql-08-02-q01" view="row" title="Three, four, two" depth="quick"}
:::
:::practice{id="nx-sql-08-02-q02" view="row" title="The way up" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s04" view="row" depth="quick"}
:::

## Level and path

**Picture it:** a child asks: “How did you get here?” Everybody answers: “First as my parent did, then one step more.”

:::machine{#fig-path spec="sql-08-tree-path" depth="quick"}
:::

**Rule:** begin with `0 AS level, name AS path`. In the rule write `level + 1` and `path || ' > ' || e.name`. A row can carry anything that follows from the row before.

::::example{#ex-carry level="easy" title="One row, step by step" depth="quick"}
Which `level` and `path` does Gita get, starting with Anita?

:::step{why="Gita is found through her manager, Chitra."}
Chitra: 1, `Anita > Chitra`
:::

:::step{why="One step more."}
Level $1 + 1$, and `> Gita` behind the path.
:::

:::answer
**2 and `Anita > Chitra > Gita`.**
:::
::::

**Spot it:** “with the level”, “show the hierarchy”, “the full path”, “indent”, “at most two levels below”.

:::trick{#trick-path title="Count the signs" depth="quick"}
The level is the number of `>` in the path. So a path answers three questions: how deep, under whom, and in which order to print.

- **Works when:** a result must look like a tree: `ORDER BY path`.
- **Fails when:** a name contains the sign itself, or numbers are sorted as text: 10 before 9.
- **Example:** `Anita > Chitra > Gita` has two signs: level 2.
:::

::::example{#ex-sort view="row" level="easy" title="Print it like a tree" adds="sorting by path puts children below their parent" depth="quick"}
What is the difference between `ORDER BY level` and `ORDER BY path`?

:::step{why="By level: all of one level, then the next."}
Bala, Chitra, Hari, then all their people.
:::

:::answer
**By path, each person is followed by their own people.** With `repeat('. . ', level)` in front it looks like a tree.
:::

:::machine{#fig-ex-sort spec="sql-08-tree-ex-sort" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="medium" title="At most two levels" adds="the brake must stand inside the recursion" depth="quick"}
You want only two levels below Anita. Does `WHERE level <= 2` belong inside the recursion or behind it?

:::step{why="Behind it, all levels are found first, and then thrown away."}
The answer is right, but the work is done for nothing. In a graph with circles it would never end.
:::

:::answer
**Inside: `WHERE t.level < 2`.** It tests the old row: from level 1 the level 2 is still made, from level 2 nothing.
:::
::::

::::example{#ex-common view="row" level="gate" title="The nearest common boss" adds="two walks up, then a join" depth="quick"}
Who is the lowest person above both Dev and Farhan?

:::step{why="Walk up from each of them and count the steps."}
Dev 0, Bala 1, Anita 2. Farhan 0, Chitra 1, Anita 2.
:::

:::step{why="Whoever stands in both lists is above both."}
Join the lists, and keep the one with the fewest steps.
:::

:::answer
**Anita.** One `WITH RECURSIVE` may hold both walks, one after the other, with a comma between them.
:::

:::machine{#fig-ex-common spec="sql-08-tree-ex-common" depth="quick"}
:::
::::

:::practice{id="nx-sql-08-02-q03" view="row" title="Sorted by path" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s03" view="row" depth="quick"}
:::

## Routes with circles

**Picture it:** a walk through a maze. Without a thread you go round and round. With the thread you see: here I have been.

:::machine{#fig-route spec="sql-08-tree-route" depth="quick"}
:::

**Rule:** the path is the memory. Before each step ask: is the next place already in it?
`way || t.to_code` adds a place, and `WHERE t.to_code <> ALL (way)` refuses a repeated one.

::::example{#ex-byhand level="medium" title="All ways by hand" depth="quick"}
Trains: A→B, B→A, B→C, A→C. Start at A. Which ways are found?

:::step{why="Two trains leave A."}
AB, AC
:::

:::step{why="From B: A is in the way AB, C is not. From C no train leaves."}
ABC
:::

:::answer
**A, AB, AC, ABC.** C is reached twice, because the rows are ways, not places.
:::
::::

**Spot it:** “can one get from … to …”, “with at most two changes”, “friends of friends”, “the query never ends”.

:::trick{#trick-memory title="Three brakes for a circle" depth="quick"}
Only the places? `UNION`, and nothing else in the row. The ways too? Keep the path. Only a few steps? A limit for the level.

- **Works when:** you choose the brake by what is asked.
- **Fails when:** `UNION` is used and the row also holds a level or a cost: the row is new every time, and it never ends.
- **Example:** “Which stations can be reached?” needs only `UNION`.
:::

::::example{#ex-reach view="row" level="easy" title="Which stations at all?" adds="without the way, UNION is brake enough" depth="quick"}
You need only the stations, not the ways. What can be left out?

:::step{why="The row holds only the station. A station that was found before is an equal row."}
`UNION` drops it.
:::

:::answer
**The list and the `WHERE`.** Four stations come out, New Delhi included. Bhopal is not among them.
:::

:::machine{#fig-ex-reach spec="sql-08-tree-ex-reach" depth="quick"}
:::
::::

::::example{#ex-cheap view="row" level="medium" title="The cheapest way" adds="find all ways first, choose afterwards" depth="quick"}
Tolls: J→A 90, J→D 30, D→A 40, D→M 80, A→M 20, M→J 10. What is the cheapest way from J to M?

:::step{why="Carry the cost along, and refuse repeated towns."}
JAM: 110. JDM: 110. JDAM: $30 + 40 + 20 = 90$.
:::

:::answer
**J, D, A, M for 90.** It has the most steps and the lowest price. So a search must not stop at the first arrival.
:::

:::machine{#fig-ex-cheap spec="sql-08-tree-ex-cheap" depth="quick"}
:::
::::

::::example{#ex-cycle view="row" level="gate" title="Let the database watch the circle" adds="the CYCLE clause marks the repeated row" depth="quick"}
What does `CYCLE stop SET again USING way` do behind the recursion?

:::step{why="It names the column to watch, a mark, and a column for the way."}
The database keeps the list itself.
:::

:::step{why="The repeated row is still printed, with again = true. From there it does not go on."}
Filter with `WHERE NOT again`.
:::

:::answer
**The same as your own list, in one line.** PostgreSQL has it since version 14. Its sister `SEARCH DEPTH FIRST BY … SET …` gives a column to sort like a tree.
:::

:::machine{#fig-ex-cycle spec="sql-08-tree-ex-cycle" depth="quick"}
:::
::::

:::practice{id="nx-sql-08-02-q04" view="row" title="How many ways?" depth="quick"}
:::
:::practice{id="nx-sql-08-02-q05" view="row" title="UNION and a level" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s05" view="row" depth="quick"}
:::

## Parts of parts

**Picture it:** 2 boxes with 6 eggs each are 12 eggs. You multiply on the way into the box, and you add when there are several boxes of different kinds.

:::machine{#fig-parts spec="sql-08-tree-parts" depth="quick"}
:::

**Rule:** along a way **multiply**: `r.qty * p.qty`. Over all ways **add**: `sum(qty) … GROUP BY piece`. Always `UNION ALL`.

::::example{#ex-shelf level="medium" title="A shelf" depth="quick"}
A shelf has 5 boards and 2 sides. A board needs 4 screws, a side needs 6. How many screws?

:::step{why="Multiply along each way."}
$5 \cdot 4 = 20$ and $2 \cdot 6 = 12$
:::

:::step{why="The two ways end at the same piece. Add them."}
$20 + 12 = 32$
:::

:::answer
**32 screws.** The recursion gives two rows for the screws, and `GROUP BY` makes one of them.
:::
::::

**Spot it:** “how many in all are needed for one …”, “recipe”, “consists of”, “share of a share”.

:::trick{#trick-multiply title="Down multiply, together add" depth="quick"}
Draw the tree and write each number on its line. Multiply down to the leaf. If a leaf appears twice, add.

- **Works when:** amounts, percentages of percentages, or chances are asked.
- **Fails when:** tolls or kilometres are asked: along a way they are added.
- **Example:** Firm A owns 50 percent of B, and B owns 40 percent of C: $0.5 \cdot 0.4 = 20$ percent.
:::

::::example{#ex-leaves view="row" level="easy" title="Only what must be bought" adds="a leaf never stands on the left side" depth="quick"}
Wheels are built, spokes are bought. How do you find the pieces without parts?

:::step{why="A piece with parts stands somewhere in the column whole."}
`NOT EXISTS (SELECT 1 FROM part p WHERE p.whole = r.piece)`
:::

:::answer
**Test it outside, after the recursion.** Inside, the wheel would be thrown away, and its spokes would never be found.
:::
::::

::::example{#ex-cost view="row" level="medium" title="And what does it cost?" adds="the finished amounts are joined with prices" depth="quick"}
A spoke costs 5 rupees and a screw 2. What do the bought parts of one bicycle cost?

:::step{why="Prices are given only for pieces that are bought, so an inner join leaves the others out."}
$64 \cdot 5 = 320$ and $8 \cdot 2 = 16$
:::

:::answer
**336 rupees.** The recursion ends with the amounts. Everything after it is a normal join.
:::

:::machine{#fig-ex-cost spec="sql-08-tree-ex-cost" depth="quick"}
:::
::::

::::example{#ex-all view="row" level="gate" title="UNION loses four screws" adds="equal rows from two ways are both needed" depth="quick"}
The wheels need $2 \cdot 2 = 4$ screws, the brakes $2 \cdot 2 = 4$. With `UNION` the sum is 4, not 8. Why?

:::step{why="Both ways give the same row."}
(screw, 4) and (screw, 4)
:::

:::step{why="UNION keeps one of two equal rows."}
Half of the screws are gone, without an error.
:::

:::answer
**Use `UNION ALL` when you count.** And because parts never contain themselves, there is no circle to fear.
:::

:::machine{#fig-ex-all spec="sql-08-tree-ex-all" depth="quick"}
:::
::::

:::practice{id="nx-sql-08-02-q06" view="row" title="Lids in a box" depth="quick"}
:::
:::solve{id="nx-sql-08-02-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- One join is one step. The recursion repeats it, level by level.
- Down: `e.manager_id = t.emp_id`. Up: `e.emp_id = t.manager_id`.
- Carry what you need: `level + 1`, the path, the cost, the start.
- `ORDER BY path` prints a tree.
- Circles: `UNION` for places alone, a path for ways, or the `CYCLE` clause.
- Parts: multiply down, add over the ways, always with `UNION ALL`.
:::
