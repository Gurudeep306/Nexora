---
id: inside-a-dbms
subject: dbms
chapter: why-databases
title: "Inside a database system"
order: 3
prerequisites: []
pyq_topics: []
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "The parts checked against Silberschatz, Korth and Sudarshan, Database System Concepts (database engine, database users and administrators), and Ramakrishnan and Gehrke, Database Management Systems (structure of a DBMS)."
updated: "2026-12-26"
---

You press Enter. Four thousandths of a second later three names stand on the screen. In this time your question was read, checked, planned and carried out, and perhaps an arm of a disk moved. Who did
all that, and in which order?

:::why{#why}
- **The problem:** One sentence such as “the students of CS” has to become movements of blocks between a disk and memory.
- **The obvious way:** One big program does everything.
- **Where it hurts:** Checking grammar, choosing a way, sharing memory and surviving a crash are different arts. Mixed together, none can be improved alone.
- **The idea:** A chain of small parts. Each does **one** job and hands its result to the next.
:::

:::terms{#terms}
- **Query:** A question to the database. You say **what** you want.
- **Plan:** The way to the answer, step by step. It says **how**.
- **Block (or page):** The smallest piece that is read from a disk, often 8 KB. It holds many rows.
- **Buffer:** The part of memory where blocks are kept.
- **Catalog (or data dictionary):** The tables about the tables: names, columns, types, indexes, rights.
- **Metadata:** Data about data. The catalog is full of it.
:::

## One question, many jobs

You know the three levels: a view becomes tables, tables become files. Now write down what must happen on the way for “the students of CS”:

- Somebody checks that the sentence has a right form, and that there is a table `student`.
- Somebody chooses a way: read all rows, or go through an index.
- Somebody carries it out, row by row.
- Somebody brings the blocks into memory.

And if two people work at once, or the power fails, there is work for two more.

## The first map of the course

Every part has its place on this map. Follow the question first. Then choose “A change” and “A crash”.

:::machine{#fig-journey spec="dbms-01-journey" depth="quick"}
:::

- **Going down**, words become a plan, the plan becomes requests for rows, and these become requests for blocks.
- **Going up**, blocks become rows, and rows become your answer.
- The **locks** and the **log** are only needed when something is changed. The question did not touch the log at all.

Keep this map. Each later chapter is one place on it: files and indexes at the disk, plans at the optimiser, then locks, then the log.

:::intuition{#picture title="Keep this picture" depth="quick"}
A restaurant kitchen. The waiter reads your order and asks back if it makes no sense: the parser. The chef decides how to cook it: the optimiser.

The cook does it: the executor. The
helper keeps on the table what is needed often: the buffer manager. The store room is the disk.
:::

:::world{#world}
- **PostgreSQL:** Its blocks have 8 KB, and its log is called the write-ahead log.
- **Memory and disk:** A value in memory is there in about 100 nanoseconds. A disk with a moving arm needs about 10 milliseconds: a hundred thousand times longer.
- **See a plan yourself:** Every large DBMS can show the plan it chose. The SQL lesson on `EXPLAIN` belongs beside this one.
- **The catalog is made of tables too:** You can ask it questions like any other table.
:::

## Which part does this job?

**Picture it:** a query is slow, or a value is lost, and you must say which part to look at. In an exam the same question comes as a list of jobs and a list of parts.

Do not learn the list by heart. Ask in which form the
work arrives: as text, as a plan, as rows, as blocks, or as a promise.

:::machine{#fig-jobs spec="dbms-01-jobs" depth="quick"}
:::

:::note{#rule-parts title="Rule: six parts, six jobs" depth="quick"}
| Part | Gets | Does |
|---|---|---|
| parser | text | checks grammar and names, with the catalog |
| optimiser | a checked query | chooses the cheapest **plan** |
| executor | a plan | works through it, row by row |
| buffer manager | a block number | brings the **block**, keeps it, writes it back |
| lock manager | a wish to read or write | lets it pass, or lets it wait |
| log and recovery | every change | repeats or takes back changes after a crash |
:::

::::example{#ex-slow-query level="medium" title="The same query, two speeds" depth="quick"}
At 9:00 a query needs 2 seconds. At 9:01 the same query needs 20 milliseconds, with the same plan and the same rows. Which part made the difference?

:::step{why="The text, the plan and the rows are the same."}
Parser, optimiser and executor do the same work twice.
:::

:::step{why="The first run has brought the blocks into memory."}
At 9:01 the buffer manager has them already.
:::

:::answer
The **buffer manager**. It moves and keeps **blocks**, not rows, so all other rows of these blocks are fast now too.
:::
::::

**Spot it:** “which component”, “module of a DBMS”, “responsible for”, “data dictionary”.

:::trick{#trick-what-arrives title="Ask what arrives" depth="quick"}
Text goes to the parser, a query to the optimiser, a plan to the executor, a block number to the buffer manager.

- **Works when:** the job is part of answering one query.
- **Fails when:** the job is about several users or a crash. Then it is the lock manager or the log.
- **Example:** “Decides whether an index is used.” That is a choice between ways: the optimiser.
:::

::::example{#ex-typo view="row" level="easy" title="A wrong column name" adds="an error can end the way early" depth="quick"}
You ask for the column `rol` of `student`. How far does the question get, and how many blocks of `student` are read?

:::step{why="The sentence has a right form."}
The parser can cut it up.
:::

:::step{why="The catalog lists all columns, and `rol` is not one of them."}
The check of the names fails.
:::

:::answer
It ends **before the optimiser**. No block of `student` is read.
:::

:::machine{#fig-x-typo spec="dbms-01-ex-typo" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="The same question twice" adds="the buffer keeps whole blocks" depth="quick"}
Block 0 holds the rows 1 and 2, and memory is empty. A program asks for row 1, then for row 1 again, then for row 2. How often is the disk read?

:::step{why="Row 1 is asked for the first time, and block 0 is not in memory."}
1 read
:::

:::step{why="Row 1 is asked for again, and its block is there."}
0 reads
:::

:::step{why="Row 2 is in the same block."}
0 reads
:::

:::answer
**Once.**
:::

:::machine{#fig-x-twice spec="dbms-01-ex-twice" depth="quick"}
:::
::::

::::example{#ex-after-crash view="row" level="gate" title="Two changes and a crash" adds="what counts is the log, not the disk" depth="quick"}
Change P was committed, but its block was not yet written to the disk. Change Q was not finished, but its block **was** written to the disk already. Then the power fails. What does recovery do with each?

:::step{why="The user got the answer “done”, but the disk does not have the change."}
P is done again from the log.
:::

:::step{why="The user never got an answer, and the disk has half of the change."}
Q is taken back, with the old value from the log.
:::

:::answer
**Repeat P, undo Q.** The last chapters call this redo and undo.
:::
::::

:::practice{id="nx-dbms-01-03-q01" view="row" title="Who checks the name?" depth="quick"}
:::
:::practice{id="nx-dbms-01-03-q02" view="row" title="Reading through a buffer" depth="quick"}
:::
:::practice{id="nx-dbms-01-03-q03" view="row" title="What is on the disk after the crash?" depth="quick"}
:::

## DDL, DML or DCL? And who uses it?

**Picture it:** many different orders arrive at the same door. A student asks for marks, a programmer builds a new table, the administrator gives the clerk a right.

The DBMS treats them differently, because they change different things. Look at
the database afterwards and ask: what is different now?

:::machine{#fig-kinds spec="dbms-01-kinds" depth="quick"}
:::

:::note{#rule-kinds title="Rule: the three languages by what they change" depth="quick"}
| Language | Changes | Orders |
|---|---|---|
| **DDL**, data definition | the **catalog** | make, change or remove a table, a view, an index |
| **DML**, data manipulation | the **rows** | ask, add, change, delete rows |
| **DCL**, data control | the **rights** | give a right, take it back |
:::

- A question belongs to the DML too, although it changes nothing.
- SQL holds all three. How its statements look is the matter of the SQL lessons.

::::example{#ex-five-orders level="medium" title="Five orders on one morning" depth="quick"}
Sort: (P) a new table `club`, (Q) the clerk may read `club`, (R) 12 clubs are entered, (S) `club` gets a column `fee`, (T) all fees are set to 100.

:::step{why="They change the form of a table."}
P and S are **DDL**.
:::

:::step{why="It changes a right."}
Q is **DCL**.
:::

:::step{why="They change rows."}
R and T are **DML**.
:::

:::answer
P, S are **DDL**, R, T are **DML**, Q is **DCL**.
:::
::::

**Spot it:** “which is a DDL statement”, “the result is stored in the data dictionary”, “database administrator”.

:::trick{#trick-catalog-or-rows title="Would an empty table notice?" depth="quick"}
Imagine that the table has no rows. An order that still has an effect is DDL (or DCL, if it is about rights). An order without any effect is DML.

- **Works when:** the order is about one table that already exists.
- **Fails when:** rows are **added**. An empty table notices that as well, and it is DML.
- **Example:** “Set all fees to 100” on an empty table does nothing: DML. “Add a column” still works: DDL.
:::

::::example{#ex-empty view="row" level="easy" title="Three ways to lose the clubs" adds="deleting all rows leaves the table" depth="quick"}
Three orders: delete one row of `club`, delete all rows of `club`, remove the table `club`. Which of them is DDL?

:::step{why="After them there is still a table `club` with its columns."}
The first two are **DML**.
:::

:::step{why="After it the catalog has no `club` any more."}
The third is **DDL**.
:::

:::answer
Only the **third**.
:::

:::machine{#fig-x-empty spec="dbms-01-ex-empty" depth="quick"}
:::
::::

::::example{#ex-who view="row" level="medium" title="Who gives this order?" adds="users differ by what they know" depth="quick"}
A traveller buys a ticket on a website. Somebody wrote the program for the button. Somebody else decided that the file gets an index. Name the three roles.

:::step{why="This person uses a finished program and never sees a table."}
The first is an end user (naive user).
:::

:::step{why="This person puts queries into a program."}
The second is an application programmer.
:::

:::step{why="This person decides about storage and rights."}
The third is the database administrator (DBA).
:::

:::answer
**End user, programmer, DBA.**
:::

:::machine{#fig-x-who spec="dbms-01-ex-who" depth="quick"}
:::
::::

::::example{#ex-index-order view="row" level="gate" title="Is an index DDL?" adds="the internal level is described in the catalog too" depth="quick"}
“Build an index on `name` of `student`.” Is this DDL or DML? Does the answer of any query change?

:::step{why="An index only helps to find rows."}
No row is different afterwards.
:::

:::step{why="The catalog must describe the index."}
The catalog has something new.
:::

:::step{why="The tables are the same."}
No answer changes. Only the plans can change.
:::

:::answer
**DDL**, and no answer changes. In textbooks this part of the DDL is also called the storage definition language.
:::
::::

:::practice{id="nx-dbms-01-03-q04" view="row" title="Changes of the catalog" depth="quick"}
:::
:::practice{id="nx-dbms-01-03-q05" view="row" title="The work of the DBA" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- Parser, optimiser, executor, buffer manager, disk: a question goes down as text, plan, rows, blocks.
- The catalog holds the data about the tables.
- The buffer manager moves **blocks**. The optimiser chooses the **plan**.
- Locks keep writers apart. The log comes before the block.
- DDL changes the catalog, DML the rows, DCL the rights. A question is DML.
:::

Next: the machine is ready, but it has no tables yet. How does a described world become a design? That is the ER model.
