---
id: life-of-a-query
subject: dbms
chapter: inside-postgresql
title: The life of a query
order: 1
prerequisites: [select-project]
pyq_topics: []
est_minutes: 26
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Plans, error messages and page counts were answered by a real PostgreSQL 19 (scripts/gate-notes/postgres.mjs). Row counts are worked out on the train bookings by _checks/dbms/ch16_lessons.py, ch16_tricks.py and ch16_practice.py."
  - "PostgreSQL documentation, Overview of PostgreSQL Internals (the path of a query, parser stage, planner, executor): https://www.postgresql.org/docs/current/overview.html"
  - "Selinger et al., Access Path Selection in a Relational Database Management System, 1979 (choosing a plan by its cost). Graefe, Volcano: An Extensible and Parallel Query Evaluation System, 1994 (rows pulled one at a time)."
updated: "2026-12-29"
---

A clerk types one line: who is still on a waiting list? Two names come back.
Nobody told PostgreSQL which table to open first. Who decided that? And if the line has a mistake, who notices it?

This chapter is **beyond the GATE syllabus**. It opens a real database system and looks inside.

:::why{#why}
- **The problem:** A query says **what** is wanted: the names of waiting passengers. It does not say **how** to find them. But a computer only does steps in an order.
- **The obvious way:** One big program reads the text and does what it says, word by word.
- **Where it hurts:** Checking grammar, knowing the tables, choosing a cheap way and reading rows are different jobs. Mixed together, none of them can be improved alone.
- **The idea:** A chain of parts. Each does **one** job and hands its result to the next.
:::

:::terms{#terms}
- **Parser:** Checks the grammar and turns the text into a tree of words.
- **Analyzer:** Looks up every name and its type.
- **Catalog:** PostgreSQL's tables about its own tables: names, columns, indexes, numbers of rows.
- **Planner:** Looks for a cheap way to the answer. Books call it the **optimiser**.
- **Plan:** A tree of operators with an algorithm for each. It can be run.
- **Executor:** Runs the plan and gives out rows.
:::

## From text to rows

Send the query about the waiting list. Watch what each part hands to the next one. Then send the three broken queries.

:::machine{#fig-life spec="dbms-16-life" depth="quick"}
:::

1. The **parser** asks: are these words allowed in this order?
2. The **analyzer** asks the catalog: is there such a table, with such a column?
3. A small step, the **rewriter**, puts the definition of a view in its place. Our query uses no view.
4. The **planner** compares ways by their guessed cost. It does not try them.
5. The **executor** runs the winner. Only here are values read.

## Same text, other plan

The text is the same every time. The plan is not, because the planner also looks at the **size** of the table.

:::machine{#fig-sizes spec="dbms-16-sizes" depth="quick"}
:::

- With 8 passengers, the table is one page. No index can beat that.
- With 6000 passengers, three pages are enough in place of 50.

So a program does not have to change when its tables grow. This freedom is the reason why SQL says only what is wanted.

:::intuition{#picture title="Keep this picture" depth="quick"}
A query is an address in a taxi. You say where you want to go. The driver knows the map, guesses how long each way takes, and drives one.

SQL is the address, the catalog is the map, and the plan is the way.
:::

:::world{#world}
- **See a plan yourself:** Write `EXPLAIN` before a query. You get the plan and not the rows. The [SQL editor](/learn/sql-editor) here runs PostgreSQL too.
- **Read more:** [The path of a query](https://www.postgresql.org/docs/current/query-path.html) in the PostgreSQL documentation has the same steps.
- **Choosing by cost** goes back to IBM's [System R, 1979](https://doi.org/10.1145/582095.582099). PostgreSQL still works this way.
- **Rows on demand** were described for the [Volcano system, 1994](https://doi.org/10.1109/69.273032).
:::

## Which step does what?

**Picture it:** a kitchen with a counter. A guest orders one dish at a time, and the cook prepares it when it is asked for. Rows move through a plan in the same way:

- The top operator is asked for **one** row. It asks the operator below, and so on down to the table.
- A row that passes everything leaves at the top at once. The answer can begin before the table has been read to its end.
- Some operators cannot work like that. A sort may not hand out a row before it has seen the last one.

:::machine{#fig-pull spec="dbms-16-pull" depth="quick"}
:::

:::note{#rule-blocking title="Rule: who can answer row by row" depth="quick"}
A **pipelined** operator hands on a row as soon as it gets one: σ, π, the outer side of a join.

A **blocking** operator reads all its input first: sorting, grouping by sorting, and the table that a hash join loads into memory.
:::

::::example{#ex-steps level="medium" title="Put a name on each decision" depth="quick"}
Which part of PostgreSQL decides each of these for the waiting list? (a) That `status` is a column of `booking`. (b) That `booking` is loaded into the hash table, and not `passenger`. (c) That an index is not worth it.


:::step{why="A column can only be found where columns are written down."}
(a) the **analyzer**, with the catalog
:::

:::step{why="Both ways give the same answer, so this is a choice between equal plans."}
(b) the **planner**
:::

:::step{why="Again a choice, made with the number of pages."}
(c) the **planner**
:::

:::answer
The executor decides none of them. It does what the plan says.
:::
::::

Now you: three queries go wrong, each at another place.

:::machine{#fig-who spec="dbms-16-who" depth="quick"}
:::

**Spot it:** “which phase detects …”, “in which order are the steps”, “which operator must read its whole input”, or a plan with the question how many rows are read before the first answer.

:::trick{#trick-needs title="Ask what must be known" depth="quick"}
Only the grammar: the parser. Also the names: the analyzer. Also sizes and indexes: the planner. Also the rows: the executor.


- **Works when:** you take the **first** part that knows enough.
- **Fails when:** the value stands in the text itself. `1 / 0` needs no row, and the planner may notice it already.
- **Example:** “no table `pasenger`” needs the names, not the rows: the analyzer.
:::

:::trick{#trick-last-row title="Could the last row change the first answer?" depth="quick"}
Imagine that the best row of all comes last. If the first answer would then be another one, the operator must wait for the end: it blocks.


- **Works when:** the rows come in no useful order.
- **Fails when:** they come sorted already, for example from an index. Then no sort is needed, and nothing blocks.
- **Example:** “smallest amount first” blocks. “amount above 1000” does not.
:::

::::example{#ex-first-row view="row" level="easy" title="Three rows, then an answer" adds="reading stops at the first row that passes" depth="quick"}
The plan reads `payment` from its first row and keeps the rows with `method = Card`. How many rows are read until the first answer appears?


:::step{why="Payments 1 and 2 were made by UPI."}
Two rows fail.
:::

:::step{why="It passes σ and π at once and leaves at the top."}
Payment 3 was made by card.
:::

:::answer
**3 rows** of 13.
:::

:::machine{#fig-x-first-row spec="dbms-16-ex-first-row" depth="quick"}
:::
::::

::::example{#ex-blocking view="row" level="medium" title="The same with a sort" adds="a blocking operator makes the first answer as expensive as all of them" depth="quick"}
Now the card payments are wanted with the smallest amount first. `payment` has 13 rows and comes in the order of `pay_id`. How many rows are read before the first one comes out?


:::step{why="The smallest amount could stand in the last row."}
The sort asks for all rows.
:::

:::step{why="After that nothing is read any more."}
Three payments come out, one after the other.
:::

:::answer
**All 13.** The first one is 540 rupees, for booking 4112.
:::

:::machine{#fig-x-blocking spec="dbms-16-ex-blocking" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="gate" title="Only two rows are wanted" adds="a limit saves work only when nothing below it blocks" depth="quick"}
A program wants only **2** payments with `amount > 1200` (13 rows, in the order of `pay_id`). How many rows are read (a) in any order, (b) with the smallest amount first?


:::step{why="Payments 3 and 9 pass. After the second one nobody asks any more."}
(a) 9 rows
:::

:::step{why="The sort needs every row before it can say which one is the smallest."}
(b) 13 rows
:::

:::answer
**9 and 13.** The limit helps only the plan without a blocking operator.
:::
::::

:::practice{id="nx-dbms-16-01-q01" view="row" title="The order of the steps" depth="quick"}
:::
:::practice{id="nx-dbms-16-01-q02" view="row" title="Which operators block?" depth="quick"}
:::
:::practice{id="nx-dbms-16-01-q03" view="row" title="Rows made on the way" depth="quick"}
:::
:::practice{id="nx-dbms-16-01-q04" view="row" title="What does a plan add to a tree?" depth="quick"}
:::
:::practice{id="nx-dbms-16-01-q05" view="row" title="Rows read before the first answer" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A query says what. The plan says how.
- Text, words, names, plan, rows: parser, analyzer, planner, executor.
- An error is found by the first part that knows enough.
- The planner compares guesses. The same text can get another plan when the table grows.
- Rows are pulled from the top, one at a time.
- Sorting and loading a hash table block. σ and π do not.
:::

Next: the executor asks for pages. Where do they wait, and which one has to go when memory is full?
