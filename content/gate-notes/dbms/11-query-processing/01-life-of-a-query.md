---
id: life-of-a-query
subject: dbms
chapter: query-processing
title: The life of a query
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 26
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every row count is worked out on the rows of the course's college by _checks/dbms/ch11_lessons.py, ch11_tricks.py and ch11_practice.py."
  - "The steps of query processing checked against Silberschatz, Korth and Sudarshan, Database System Concepts (query processing, query optimization), and the PostgreSQL documentation (the path of a query, EXPLAIN)."
updated: "2026-12-26"
---

Asha asks the college's website for the courses in which she has more than 80 marks. One line of text goes to the database, and two titles come back.
Nobody told the database which table to open first. Who decided that, and what if the decision was bad?

:::why{#why}
- **The problem:** A query says **what** is wanted: titles, one student, more than 80 marks. It does not say **how** to find it. But a computer only does steps in an order.
- **The obvious way:** Do it exactly as it is written: join the two tables, then test the conditions, then keep the titles.
- **Where it hurts:** With 24,000 enrolments, 24,000 rows are joined with their courses, and nearly all of them are thrown away. The question was about one student.
- **The idea:** Turn the text into a tree of small operations. Rewrite the tree into a cheaper one with the **same answer**. Only then run it.
:::

:::terms{#terms}
- **Operator:** One small operation on rows: keep some (σ), keep some columns (π), join (⋈), sort.
- **Operator tree:** Tables at the bottom, the answer at the top, rows flowing upwards.
- **Plan:** An operator tree with an algorithm written on each operator. It can be run.
- **Catalog:** The database's tables about its own tables: names, columns, indexes, numbers of rows.
- **Optimiser:** The part that looks for a cheap plan.
- **Executor:** The part that runs the plan.
:::

## The same answer with less work

Two people get Asha's question on paper, with both lists beside it.

- The first one copies the course next to **every** enrolment, 12 in our small college, and then looks for Asha.
- The second one looks for Asha first. Only 2 of her enrolments have more than 80 marks. Two courses are looked up.

:::machine{#fig-two-ways spec="dbms-11-two-ways" depth="quick"}
:::

Both are right. The order of the work is **free** as long as the answer stays the same, and that freedom is worth a lot. This is why the text is not simply carried out.

## From text to rows

Follow the query through the system. Every part hands something new to the next one.

:::machine{#fig-life spec="dbms-11-life" depth="quick"}
:::

1. The **parser** reads the text. Are the words in an allowed order?
2. Every name is looked up in the **catalog**. Is there such a table, with such a column?
3. The **translator** writes the query as relational algebra: the first tree.
4. The **optimiser** looks for equal trees, and for each operator it looks for an algorithm. It compares their costs with numbers from the catalog, not by trying them.
5. The **executor** runs the winner.

The rest of the chapter opens these parts. First guessing sizes, then sorting, then the ways to join, and last the choice of the plan.

:::intuition{#picture title="Keep this picture" depth="quick"}
A query is an address in a taxi. You say where you want to go. The driver knows the map, thinks of a few ways, guesses how long each takes, and drives one of them. SQL is the
address, the catalog is the map, and the plan is the way.
:::

:::world{#world}
- **See a plan yourself:** Write `EXPLAIN` before a query in PostgreSQL, or `EXPLAIN QUERY PLAN` in SQLite. You get the tree and not the rows.
- **Read it from the inside:** The deepest line is a table that is read. The top line gives the answer.
- **A slow page:** When a website is slow, developers look at the plan first. Often the query is fine and the plan reads a whole table.
- **Same query, new plan:** When a table grows, the optimiser may choose another way, without any change in the program.
:::

## Which step does what?

**Picture it:** a kitchen with a counter. A guest orders one dish at a time, and the cook prepares it when it is asked for. Rows move through a plan in the same way:

- The top operator is asked for **one** row. It asks the operator below, and so on down to the table.
- A row that passes everything leaves at the top at once. The answer can begin before the table has been read to its end.
- Some operators cannot work like that. A sort may not hand out a row before it has seen the last one.

:::machine{#fig-pull spec="dbms-11-pull" depth="quick"}
:::

:::note{#rule-blocking title="Rule: who can answer row by row" depth="quick"}
A **pipelined** operator hands on a row as soon as it gets one: σ, π, the outer side of a join.

A **blocking** operator reads all its input first: sorting, grouping by sorting, and the table that a hash join loads into memory.
:::

::::example{#ex-steps level="medium" title="Put a name on each decision" depth="quick"}
Which part of the system decides each of these for Asha's query? (a) That `marks` is a column of `enrolled`. (b) That the condition is tested before the join. (c) That an index finds roll 1.


:::step{why="A column can only be found where columns are written down."}
(a) the lookup in the **catalog**
:::

:::step{why="Both orders give the same answer, so this is a choice between equal trees."}
(b) the **optimiser**
:::

:::step{why="The tree stays the same. Only the algorithm of one operator is chosen."}
(c) the **optimiser** again
:::

:::answer
The executor decides none of them. It does what the plan says.
:::
::::

Now you: three queries go wrong, each at another place.

:::machine{#fig-who spec="dbms-11-who" depth="quick"}
:::

**Spot it:** “which phase detects …”, “in which order are the steps”, “which operator must read its whole input”, or a plan with the question how many rows are read before the first answer.

:::trick{#trick-needs title="Ask what must be known" depth="quick"}
Only the grammar: the parser. Also the names: the catalog lookup. Also sizes and indexes: the optimiser. Also the rows: the executor.


- **Works when:** you take the **first** part that knows enough.
- **Fails when:** the value stands in the text itself. `1 / 0` needs no row, and a system may notice it while planning.
- **Example:** “no table `studnt`” needs the names, not the rows: the catalog lookup.
:::

:::trick{#trick-last-row title="Could the last row change the first answer?" depth="quick"}
Imagine that the best row of all comes last. If the first answer would then be another one, the operator must wait for the end: it blocks.


- **Works when:** the rows come in no useful order.
- **Fails when:** they come sorted already, for example from an index. Then no sort is needed, and nothing blocks.
- **Example:** “smallest cgpa first” blocks. “cgpa above 8” does not.
:::

::::example{#ex-first-row view="row" level="easy" title="Three rows, then an answer" adds="reading stops at the first row that passes" depth="quick"}
The plan reads `enrolled` from its first row and keeps the rows with `course_id = C3`. How many rows are read until the first answer appears?


:::step{why="The table begins with the enrolments of student 1."}
C1 fails, C2 fails.
:::

:::step{why="It passes σ and π at once and leaves at the top."}
The third row has C3.
:::

:::answer
**3 rows** of 12.
:::

:::machine{#fig-x-first-row spec="dbms-11-ex-first-row" depth="quick"}
:::
::::

::::example{#ex-blocking view="row" level="medium" title="The same with a sort" adds="a blocking operator makes the first answer as expensive as all of them" depth="quick"}
Names of the CS students, smallest cgpa first. `student` has 8 rows and comes in the order of `roll`. How many rows are read before the first name comes out?


:::step{why="The smallest cgpa could stand in the last row."}
The sort asks for all rows.
:::

:::step{why="After that nothing is read any more."}
Three names come out, one after the other.
:::

:::answer
**All 8.** The first name is Ravi, with 8.2.
:::

:::machine{#fig-x-blocking spec="dbms-11-ex-blocking" depth="quick"}
:::
::::

::::example{#ex-limit view="row" level="gate" title="Only two rows are wanted" adds="a limit saves work only when nothing below it blocks" depth="quick"}
A program wants only **2** rows with `marks > 90` from `enrolled` (12 rows, in the order of the college's table). How many rows are read (a) in any order, (b) with the smallest marks first?


:::step{why="Rows 3 and 9 pass. After the second one nobody asks any more."}
(a) 9 rows
:::

:::step{why="The sort needs every row before it can say which one is the smallest."}
(b) 12 rows
:::

:::answer
**9 and 12.** The limit helps only the plan without a blocking operator.
:::
::::

:::practice{id="nx-dbms-11-01-q01" view="row" title="The order of the steps" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q02" view="row" title="Which operators block?" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q03" view="row" title="Rows made on the way" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q04" view="row" title="What does a plan add to a tree?" depth="quick"}
:::
:::practice{id="nx-dbms-11-01-q05" view="row" title="Rows read before the first answer" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- A query says what. The plan says how.
- Text, names, tree, better tree, plan, rows: parser, catalog, translator, optimiser, optimiser, executor.
- Equal trees give the same answer with different work. The optimiser compares guesses. It does not try the plans.
- Rows are pulled from the top, one at a time.
- Sorting and loading a hash table block. σ and π do not.
:::

Next: how the optimiser guesses the number of rows before anything has run.
