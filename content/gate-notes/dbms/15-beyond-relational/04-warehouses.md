---
id: warehouses
subject: dbms
chapter: beyond-relational
title: Data warehouses and cubes
order: 4
prerequisites: [lsm-and-columns]
pyq_topics: []
est_minutes: 35
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every sum and every number of groups is counted in _checks/dbms/_lib_beyond.py."
  - "The terms checked against Silberschatz, Korth and Sudarshan, Database System Concepts (data analytics), and Gray and others, Data Cube (1997)."
updated: "2026-12-26"
---

The owner of forty shops asks: “Do we sell more umbrellas in Pune since last June?” Every shop has the answer for itself. Nobody has it for all, and at the tills people are waiting.

This lesson goes **beyond the GATE syllabus** of Computer Science. The GATE paper for Data Science asks for it, and so do interviews.

:::why{#why}
- **The problem:** A database for daily work keeps today's state, in many small tables, each shop in its own way.
- **The obvious way:** Ask the running systems. One large sum then reads every block, and the tills become slow.
- **Where it hurts:** The question needs years, but old prices and old addresses have been overwritten.
- **The idea:** A second database, only for questions. It gets new data every night, forgets nothing, and has a simple shape: **facts** in the middle, and around them what one asks by.
:::

:::terms{#terms}
- **OLTP:** The daily work: many short transactions, each on a few rows.
- **OLAP:** Analysis: few questions, each over millions of rows.
- **Fact:** Something that happened, with a number: a sale of 90.
- **Dimension:** What one asks by: day, shop, item.
- **Level:** How fine a dimension is: city, state, country.
:::

## Two systems, two kinds of work

:::machine{#fig-load spec="dbms-15-load" depth="quick"}
:::

- **Extract, transform, load:** copy the data out, make it alike, lay it down.
- Old rows are not changed. So “the price in June” can still be found.
- The warehouse is some hours behind. For questions over years that does no harm.

## Facts in the middle

How should the tables look, so that everybody can ask without knowing forty tables?

1. **As in the shop:** many small tables without repetition. *Trouble:* each question is a chain of joins.
2. **One wide table:** no joins. *Trouble:* the text “Pune, Maharashtra” stands in every sale.
3. **A star:** one long table of facts with short codes, and one small table for each dimension.

:::machine{#fig-star spec="dbms-15-star" depth="quick"}
:::

- In `stores` the state is repeated for every shop in it. That is **on purpose**: the table is small, and one join is saved.
- If the dimensions are cut up further, into cities and states, the star becomes a **snowflake**.

:::intuition{#picture title="Keep this picture" depth="quick"}
A shopping bill is the fact: numbers and short codes. The calendar, the map and the catalogue on the wall are the dimensions. You look up a code only when you want to know more about it.
:::

:::world{#world}
- **Snowflake, BigQuery, Redshift:** warehouses for rent, all of them column stores.
- **A pivot table in a spreadsheet:** the same moves on a small cube.
- **Every dashboard:** a click on a state that opens its cities is a drill down.
:::

## Roll up, drill down, slice, dice

**Picture it:** a cube of sugar lumps, each with a sum written on it. You can melt neighbours together, look at one layer, cut out a corner, or turn the whole cube.

- Cities down, months across, one layer for each item.
- Try all five moves, and watch the **number of cells** and the **total**:

:::machine{#fig-olap spec="dbms-15-olap" depth="quick"}
:::

:::note{#rule-moves title="Rule: what each move does" depth="quick"}
| Move | What happens to a dimension |
|---|---|
| Roll up | a coarser level, or gone: sums are added |
| Drill down | a finer level |
| Slice | fixed to **one** value |
| Dice | cut down to **some** values, in several dimensions |
| Pivot | only its place changes |
:::

Which sums could one ask for at all? With three columns there are eight groupings:

:::machine{#fig-groupings spec="dbms-15-groupings" depth="quick"}
:::

:::note{#rule-cube title="Rule: groupings and rows" depth="quick"}
$$\text{CUBE: } 2^n \text{ groupings}$$

$$\text{ROLLUP: } n + 1 \text{ groupings}$$

$$\text{rows: } (v_1 + 1)\cdots(v_n + 1)$$

There are $n$ columns, and $v$ is the number of values of a column. The $+1$ stands for “all”. The rows are those of a full CUBE in which every combination occurs.
:::

::::example{#ex-name level="medium" title="Name the move" depth="quick"}
A report shows sales by city, month and item. What is done to get (a) only the month of January, (b) states in place of cities, (c) January and February for Pune and Agra, (d) single days in place of months?


:::step{why="One dimension has one value left."}
(a) slice
:::

:::step{why="Cities are added up to a coarser level."}
(b) roll up
:::

:::step{why="Two dimensions are cut down, each to some values."}
(c) dice
:::

:::step{why="A finer level is wanted."}
(d) drill down
:::

:::answer
(b) can be worked out from the report. For (d) you must go back to the facts.
:::
::::

**Spot it:** “star schema”, “fact table”, “measures”, “roll-up”, “group by cube”, “OLAP”.

:::trick{#trick-dimension title="Look at one dimension at a time" depth="quick"}
Compare it before and after. One value left: slice. Some values left: dice. Other, coarser values: roll up. Finer ones: drill down.


- **Works when:** you see the table before and after the move.
- **Fails when:** a dimension has disappeared. That can be a slice (one value was taken) or a roll up (all were added). Look at the **numbers**.
- **Example:** cities become states: roll up.
:::

:::trick{#trick-plus-one title="One more value for each column" depth="quick"}
Add 1 to the number of values of each column and multiply. That is the number of rows of a full CUBE.


- **Works when:** every combination has at least one fact.
- **Fails when:** ROLLUP is asked for. Then add the products from the left: $v_1 v_2 v_3 + v_1 v_2 + v_1 + 1$.
- **Example:** 3, 4 and 5 values: CUBE 120 rows, ROLLUP 76.
:::

::::example{#ex-slice view="row" level="easy" title="One layer" adds="a slice has one dimension less" depth="quick"}
A cube has 4 cities, 3 months and 2 items. The item is fixed to “Lamp”. How many numbers are left, and how many dimensions?


:::step{why="The item has only one value now."}
$4 \cdot 3 = 12$
:::

:::answer
**12 numbers, 2 dimensions.**
:::

:::machine{#fig-x-slice spec="dbms-15-ex-slice" depth="quick"}
:::
::::

::::example{#ex-dice view="row" level="medium" title="A smaller cube" adds="a dice keeps all its dimensions" depth="quick"}
From the same cube take Nagpur and Pune, January and February, and both items. How many numbers are left?


:::step{why="Two values in each dimension."}
$2 \cdot 2 \cdot 2$
:::

:::answer
**8 numbers**, still 3 dimensions.
:::

:::machine{#fig-x-dice spec="dbms-15-ex-dice" depth="quick"}
:::
::::

::::example{#ex-cube view="row" level="medium" title="Every sum there is" adds="the rows of a full CUBE, grouping by grouping" depth="quick"}
Year has 2 values, city 2 and item 3, and every combination occurs. How many rows does a CUBE give?


:::step{why="Each column has one more value: all."}
$(2 + 1)(2 + 1)(3 + 1)$
:::

:::answer
**36 rows**, and 12 of them are the finest ones.
:::

:::machine{#fig-x-cube spec="dbms-15-ex-cube" depth="quick"}
:::
::::

::::example{#ex-average view="row" level="gate" title="The average of averages" adds="not every number can be rolled up" depth="quick"}
In Agra 2 sales have an average of 10. In Kanpur 8 sales have an average of 20. What is the average for both together?


:::step{why="Go back to the sums."}
$2 \cdot 10 + 8 \cdot 20 = 180$, for 10 sales
:::

:::answer
**18**, and not 15. So a warehouse keeps the **sum and the count**: these can be added. An average cannot.
:::
::::

:::practice{id="nx-dbms-15-04-q01" view="row" title="From months to years" depth="quick"}
:::
:::practice{id="nx-dbms-15-04-q02" view="row" title="Rows of a full CUBE" depth="quick"}
:::
:::practice{id="nx-dbms-15-04-q03" view="row" title="Rows of a ROLLUP" depth="quick"}
:::
:::practice{id="nx-dbms-15-04-q04" view="row" title="True about a star" depth="quick"}
:::
:::practice{id="nx-dbms-15-04-q05" view="row" title="Two averages, one answer" depth="quick"}
:::

## A shop grows

The whole chapter as one story: more machines, a commit across them, a flood of writes, a sum over one column, and a cube for the owner.

:::machine{#fig-scene spec="dbms-15-scene" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Daily work and analysis get two systems. New data is loaded in between.
- Star: a long table of facts, small tables of dimensions around it.
- Dimensions repeat values on purpose, to save joins.
- Roll up is coarser, drill down is finer.
- Slice fixes one value, dice keeps some.
- CUBE: $2^n$ groupings. ROLLUP: $n + 1$.
- Sums and counts can be rolled up, averages cannot.
:::

Next: the whole course once more, on one running database.
