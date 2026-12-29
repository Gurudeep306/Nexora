---
id: choosing-indexes
subject: dbms
chapter: slow-queries
title: Choosing indexes
order: 4
prerequisites: [index-kinds, reading-explain]
pyq_topics: []
est_minutes: 34
difficulty: core
scope: beyond
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every number of pages was measured by a real PostgreSQL 19 on 24,000 bookings (scripts/gate-notes/postgres.mjs), and worked out again by _checks/dbms/ch17_lessons.py, ch17_tricks.py and ch17_practice.py."
  - "PostgreSQL documentation: Multicolumn Indexes https://www.postgresql.org/docs/current/indexes-multicolumn.html, Index-Only Scans https://www.postgresql.org/docs/current/indexes-index-only-scans.html, Combining Multiple Indexes https://www.postgresql.org/docs/current/indexes-bitmap-scans.html"
  - "O'Neil and Quass, Improved Query Performance with Variant Indexes, 1997 (indexes made of rows of bits)."
updated: "2026-12-29"
---

Two developers repair the same slow page. One adds an index on every column. Now booking a ticket is slow. The other adds **one** index, and three pages are enough where 153 were read. How did they know which one?

This lesson is **beyond the GATE syllabus**.

:::why{#why}
- **The problem:** A table has many columns and many queries. An index on each column would be easy to write down.
- **The obvious way:** Do that, and let the planner choose.
- **Where it hurts:** Every new booking must go into **every** index. And an index on the wrong column is never used at all.
- **The idea:** Start from the queries, not from the columns. One index with the right columns in the right order can serve several of them.
:::

:::terms{#terms}
- **Composite index:** An index on several columns, sorted by the first, then by the second.
- **Covering index:** It holds every column that a query needs.
- **Index-only scan:** The answer comes from the index. The table is not touched.
- **Bitmap:** A row of bits, one for each record: 1 for a hit.
- **Stored copy:** A result that is kept in a row of its own, and changed at every booking.
:::

## Two columns, one order

A telephone book is sorted by surname, then by first name. Try to find everybody whose **first** name is Asha.

:::machine{#fig-composite spec="dbms-17-composite" depth="quick"}
:::

- With the first column, the hits stand side by side.
- With both, the stretch gets shorter.
- With the second one alone, the hits are scattered over the whole index.

## The table is not always needed

An index entry holds the values of its columns. If the query asks for nothing else, the work ends there.

:::machine{#fig-cover spec="dbms-17-cover" depth="quick"}
:::

And two indexes can work together. Each gives a row of bits, and the processor combines them:

:::machine{#fig-bitmap spec="dbms-17-bitmap" depth="quick"}
:::

PostgreSQL builds such rows of bits while the query runs. Its plan then says “Bitmap Index Scan”, and “BitmapAnd” when two are combined.

:::intuition{#picture title="Keep this picture" depth="quick"}
An index is a second book, sorted in another way. It is useful when your question begins as the book is sorted. And somebody must write every new entry into every book.
:::

:::world{#world}
- **Order of columns:** The [PostgreSQL documentation](https://www.postgresql.org/docs/current/indexes-multicolumn.html) explains which conditions narrow the stretch that is read.
- **Newer versions jump:** Since version 18, PostgreSQL can skip through an index whose first column has few values.
- **Bits on the disk:** Some warehouse systems store [such rows of bits](https://doi.org/10.1145/253260.253268) as an index of their own.
- **Unused indexes:** The view `pg_stat_user_indexes` counts how often each index was used.
:::

## Does this index help this query?

**Picture it:** three questions arrive all day: my bookings, how many on this day, how many on this train and day. You may build one index. Which questions begin the way it is sorted?

Try each index, and solve the three tasks:

:::machine{#fig-lab spec="dbms-17-lab" depth="quick"}
:::

:::note{#rule-order title="Rule: equality first, then the range" depth="quick"}
Put the columns in this order:

1. columns that are compared with `=`, first those that **all** the queries use
2. then the one column with a range or a sort order
3. then columns that are only shown, if the table can be spared by that

An index on $(a, b)$ serves queries on $a$ and on $a, b$. It is a poor help for $b$ alone.
:::

::::example{#ex-choose level="medium" title="One index for two counts" depth="quick"}
Query 1 counts the bookings of one day. Query 2 counts those of one train on one day. Which single index serves both: (day), (train_no, day) or (day, train_no)?

:::step{why="Query 1 knows only the day."}
The index must begin with `day`.
:::

:::step{why="Query 2 also knows the train, and that narrows the stretch."}
`train_no` comes second.
:::

:::answer
**(day, train_no)**: 5 and 3 pages. With (day) alone, query 2 needs 156, and with (train_no, day) query 1 needs 45.
:::
::::

**Spot it:** “which index”, “in which order should the columns stand”, or a plan with a sequential scan although an index exists.

:::trick{#trick-prefix title="Cover the end of the index" depth="quick"}
Write the columns of the index in order. Which part from the **left** does the query know with `=`? Only this part leads to one stretch.


- **Works when:** the index is a B+ tree.
- **Fails when:** the first column has very few values. Newer versions then jump from value to value.
- **Example:** (train_no, day), and only the day is known: 45 pages in place of 5.
:::

:::trick{#trick-hits title="Count the pages with hits" depth="quick"}
An index gives places, and then the pages must be fetched. Compare the number of hits with the number of pages in the table.


- **Works when:** the hits are fewer than the pages. Then the index saves work.
- **Fails when:** the index covers the query, or the hits lie side by side. Then even many hits are cheap.
- **Example:** 800 hits scattered over 153 pages: every page is fetched.
:::

::::example{#ex-gap view="row" level="easy" title="The first column is missing" adds="without the first column there is no single stretch" depth="quick"}
The index is on (train_no, day), and there are 20 trains. The query knows only the day. PostgreSQL touches 45 pages. Why not 3, and why not all 153?

:::step{why="The day stands in 20 places, one for each train."}
It must look 20 times.
:::

:::step{why="Each look goes down the tree, for a few pages."}
A little more than 2 pages each.
:::

:::answer
It **jumps from train to train**. That is better than the whole table, and much worse than the 5 pages of an index on (day).
:::

:::machine{#fig-x-gap spec="dbms-17-ex-gap" depth="quick"}
:::
::::

::::example{#ex-many view="row" level="medium" title="An index that finds too much" adds="scattered hits bring every page of the table" depth="quick"}
With the index on (day), the count for one train and one day touches 156 pages. The table has only 153. How can that be?

:::step{why="The index knows the day but not the train."}
It finds 800 bookings, and only 40 are for this train.
:::

:::step{why="The 800 bookings lie scattered."}
All 153 pages must be fetched, and 3 pages of the index come on top.
:::

:::answer
$153 + 3 = $ **156**. With `train_no` in the index, the table is not needed at all: 3 pages.
:::

:::machine{#fig-x-many spec="dbms-17-ex-many" depth="quick"}
:::
::::

::::example{#ex-range view="row" level="gate" title="Equality and a range" adds="the column with the range comes last" depth="quick"}
There are 20 trains, 30 days, and 40 bookings for each pair. A query wants one train and 10 days in a row. How many entries does it read in (train_no, day), and how many lie between the ends in (day, train_no)?

:::step{why="Inside one train, the 10 days are neighbours."}
$10 \cdot 40 = 400$
:::

:::step{why="Here the 10 days are neighbours, with all 20 trains in each."}
$10 \cdot 20 \cdot 40 = 8000$
:::

:::answer
**400 against 8000.** Equality first, then the range.
:::
::::

:::practice{id="nx-dbms-17-04-q01" view="row" title="Which index is used?" depth="quick"}
:::
:::practice{id="nx-dbms-17-04-q02" view="row" title="Entries in the stretch" depth="quick"}
:::
:::practice{id="nx-dbms-17-04-q03" view="row" title="Can the table be spared?" depth="quick"}
:::

## Is a stored copy worth it?

**Picture it:** the start page says “24,000 tickets sold”. You can count the tickets whenever somebody opens the page. Or you write the number on a board and change it at every sale.

Normal forms say that a fact is stored **once**. A copy breaks that on purpose. So it must bring a lot.

:::machine{#fig-copy spec="dbms-17-copy" depth="quick"}
:::

:::note{#rule-copy title="Rule: try the index first" depth="quick"}
Per day, with $r$ questions and $w$ bookings, a copy saves pages when

$$r \cdot (\text{count} - \text{read}) > w \cdot \text{update}$$

- Can an index make the count cheap? Then do not store a copy.
- If you store it, change it in the **same transaction** as the booking, or it will be wrong one day.
:::

::::example{#ex-two-counts level="medium" title="Two numbers on one page" depth="quick"}
Counting one train and day reads 3 pages, and its stored row 3 as well. Counting all tickets reads 153 pages, and its stored row 1. An update costs 6 and 3 pages. There are 200 bookings and 20 questions a day. Which copy pays?

:::step{why="The copy is no cheaper to read, so nothing pays for the updates."}
One train: $20 \cdot 0 < 200 \cdot 6$
:::

:::step{why="Each question saves 152 pages."}
All tickets: $20 \cdot 152 = 3040 > 200 \cdot 3 = 600$
:::

:::answer
Only the **number of all tickets**.
:::
::::

**Spot it:** “denormalise”, “materialised view”, “counter”, a page that shows a total to everybody.

:::trick{#trick-share title="How many rows go into one number?" depth="quick"}
A copy replaces the reading of many rows by one. So look at how many rows the number is made of.


- **Works when:** thousands of rows go into one number that many people see.
- **Fails when:** an index finds the few rows at once.
- **Example:** 40 bookings of one train and day: use the index. 24,000 tickets: a copy can pay.
:::

::::example{#ex-even view="row" level="easy" title="How many questions are enough?" adds="the updates must be paid back" depth="quick"}
100 bookings a day cost 3 pages each for the copy. Each question saves 152 pages. From how many questions a day does the copy pay?

:::step{why="All updates of the day."}
$100 \cdot 3 = 300$ pages
:::

:::step{why="One question is not enough, two are."}
$152 < 300 < 304$
:::

:::answer
**From 2 questions a day.**
:::

:::machine{#fig-x-even spec="dbms-17-ex-even" depth="quick"}
:::
::::

::::example{#ex-hot view="row" level="medium" title="Everybody changes one row" adds="a copy can make writers wait for each other" depth="quick"}
The number of all tickets is one row. A transaction holds its lock for 20 ms. How many bookings a second can there be at most, and what if there is one row for each of 30 days?

:::step{why="Only one transaction at a time may change the row."}
$1000 / 20 = 50$ a second
:::

:::step{why="Bookings for different days no longer wait for each other."}
at best $30 \cdot 50 = 1500$
:::

:::answer
**50**, and up to **1500** with a row for each day. The page then adds up 30 rows.
:::

:::machine{#fig-x-hot spec="dbms-17-ex-hot" depth="quick"}
:::
::::

::::example{#ex-wrong view="row" level="gate" title="The copy is wrong" adds="two facts in two places can disagree" depth="quick"}
A program stores a booking and changes the counter in a **second** transaction. The machine fails between the two, 5 times a year. After two years, how far off is the counter, and what does PostgreSQL report?

:::step{why="Each failure loses one change."}
$2 \cdot 5 = 10$
:::

:::step{why="To PostgreSQL these are two rows without a rule between them."}
No error.
:::

:::answer
**10 too few, and nobody is told.** In one transaction, both changes are kept or none.
:::
::::

:::practice{id="nx-dbms-17-04-q04" view="row" title="Does the counter pay?" depth="quick"}
:::
:::practice{id="nx-dbms-17-04-q05" view="row" title="True about indexes and copies" depth="quick"}
:::

:::summary{#summary title="On one screen" depth="quick"}
- Start from the queries. Equality first, then the range, then columns that are only shown.
- An index on $(a, b)$ leads to $a$, and to $a, b$. For $b$ alone it helps little.
- When the index holds everything, the table is not read.
- Many scattered hits bring every page of the table.
- Every index makes every insert dearer. Delete those that no query uses.
- A stored copy: only for numbers made of very many rows, in the same transaction.
:::

Next: how many people read and write the same rows without waiting for each other.
