---
id: three-levels
subject: dbms
chapter: why-databases
title: "Three levels and data independence"
order: 2
prerequisites: []
pyq_topics: [db/er]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch01_tricks.py."
  - "The levels after Silberschatz, Korth and Sudarshan, Database System Concepts, the authors’ slides of chapter 1 (https://cse.iitkgp.ac.in/~ksrao/pdf/dbms-22/ch1.pdf)."
  - "The three schemas and both kinds of independence after R. McCloskey’s lecture notes on database concepts, University of Scranton (https://www.cs.scranton.edu/~mccloske/courses/cmps341/en_chap2_lec.html)."
  - "Why programs should not depend on order, indexes or paths after E. F. Codd, A Relational Model of Data for Large Shared Data Banks, 1970 (https://web.eecs.umich.edu/~michjc/eecs584/Papers/codd_1970.pdf)."
updated: "2026-12-29"
---

Over the weekend the railway moves its bookings to a faster disk, sorts the files anew and adds an index.

On Monday not one program has to be changed. In the last lesson one new
field in a file was enough to break a program. What is different now?

:::why{#why}
- **The problem:** Data lives for decades. In that time disks, files and tables change again and again, while hundreds of programs use them every day.
- **The obvious way:** Each program knows the files: which file, which field, which order.
- **Where it hurts:** Every change of a file is then a change in every program that reads it.
- **The idea:** Describe the data on **three levels**, and let a translator stand between two neighbours. Change one level, and rewrite only the translator beside it.
:::

:::terms{#terms}
- **Schema:** The description of the data: which tables, which columns. It rarely changes.
- **Instance (or state):** The rows that are there at this moment. It changes with every insert.
- **View:** A table that is not stored. It is a rule that makes rows from other tables when you ask.
- **Index:** An extra structure beside a file that finds rows faster.
- **Mapping:** The translator between two levels. It says which part here is made from which part there.
- **Data independence:** A level can change without a change in the level above it.
:::

## The conductor’s list

You know that all programs ask the DBMS and never the files. Now look at how the DBMS answers.

The conductor of train 29101 has a small list on a tablet: seat, name, phone. It is made for the conductor. Behind
it stand two tables, and behind the tables blocks on a disk.

:::machine{#fig-sink spec="dbms-01-sink" depth="quick"}
:::

The question went down through two translations, and the answer came up through the same two. The conductor does not know that there is a second table.

## How many levels do you need?

Try to do it with fewer.

1. **One level: programs read files.** *Fails:* sort the file in a new way, and every program breaks.
2. **Two levels: tables above files.** Programs name columns, and the DBMS finds the place. *Fails:* split a table in two, and each program that named it breaks. And
   everybody sees everything, phones and payments too.
3. **Three levels: views above the tables.** Each group of users has its own picture. Split a table, and rewrite the views. The programs still see the old picture.

Each level has its own description:

- **External schema:** what one group of users sees. There can be **many**.
- **Conceptual schema**, also called **logical** schema: all tables, columns, keys and rules. There is **one**.
- **Internal schema**, also called **physical** schema: files, record formats, block order, indexes. There is **one**.

:::intuition{#picture title="Keep this picture" depth="quick"}
A restaurant. You read the menu: that is the external level, and the children have their own menu. The cook thinks in recipes: the conceptual level.

The store room knows on which shelf
the flour stands: the internal level. A new shelf changes no recipe, and no menu.
:::

:::world{#world}
- **Where the levels come from:** The three-schema architecture was proposed by a committee of the American standards institute (ANSI/SPARC) in the 1970s.
- **An index on a live website:** Adding one to a large table is daily work. No program is touched, and pages that took seconds open at once.
- **Your bank’s app:** The person at the counter and you look at the same account through different views.
- **Not everything is hidden:** Many real programs name tables directly, without a view. Then a split of a table does reach them.
:::

## Which level does it belong to?

**Picture it:** a question lists some objects of a database, such as a view, a relation, a B+ tree or a sorted file.

You have to say on which level each of them lives. One test sorts them all: who would notice if
it were gone?

- One group of users: **external**.
- Everybody, because a fact is missing: **conceptual**.
- Nobody, only the clock: **internal**.

:::machine{#fig-place spec="dbms-01-place" depth="quick"}
:::

:::note{#rule-levels title="Rule: what lives on which level" depth="quick"}
| Level | Other name | Holds | How many |
|---|---|---|---|
| external | view level | **views** | many |
| conceptual | logical | **relations**, columns, keys, constraints | one |
| internal | physical | **files, block order, indexes** | one |
:::

::::example{#ex-sort-four level="medium" title="Four objects of a library" depth="quick"}
A library database has: (P) the table `book(isbn, title, year)`, (Q) a hash index on `isbn`, (R) the list “new books this month” for the entrance screen, (S) the rule that `year` is not after today. Sort them.

:::step{why="Without it, facts are missing for everybody."}
P is **conceptual**.
:::

:::step{why="Without it, everything is slower, but the answers stay the same."}
Q is **internal**.
:::

:::step{why="It is made from `book` for one screen."}
R is **external**.
:::

:::step{why="It is a rule about the data itself."}
S is **conceptual**.
:::

:::answer
P and S conceptual, Q internal, R external.
:::
::::

**Spot it:** “three-schema”, “ANSI/SPARC”, “logical schema”, “match the levels with …”.

:::trick{#trick-start-with-files title="Start with files and views" depth="quick"}
In a matching question first place the two ends. Files, blocks and indexes are internal. Views are external. What is left over belongs in the middle.

- **Works when:** each level stands exactly once in the question.
- **Fails when:** “logical” is read as “what the user sees”. The logical schema is the **middle**, not the top.
- **Example:** “Relations, views, hash files.” Hash files down, views up, so relations are logical.
:::

::::example{#ex-two-views view="row" level="easy" title="Two views of one table" adds="there are many external schemas and one conceptual one" depth="quick"}
The conductor sees number and name of the bookings for one train. The cashier sees number and money of all bookings. How many external and how many conceptual schemas are there?

:::step{why="Each group of users has its own picture."}
2 external schemas
:::

:::step{why="Both pictures are made from one table."}
1 conceptual schema
:::

:::answer
**2 and 1.** The two views may show different columns and different rows.
:::

:::machine{#fig-x-two-views spec="dbms-01-ex-two-views" depth="quick"}
:::
::::

::::example{#ex-reorder view="row" level="medium" title="The rows are stored in another order" adds="order belongs to the file, not to the table" depth="quick"}
The rows of `booking` were sorted by number. Now they are grouped by train. Which schema changed?

:::step{why="There are no new columns and no new facts."}
The conceptual schema stays.
:::

:::step{why="The rows of a table have no order that you may rely on, so no view shows anything new."}
The external schemas stay.
:::

:::answer
Only the **internal** schema.
:::

:::machine{#fig-x-reorder spec="dbms-01-ex-reorder" depth="quick"}
:::
::::

::::example{#ex-schema-or-state view="row" level="gate" title="Is it the schema or the state?" adds="a new row changes no schema at all" depth="quick"}
On Monday three things happen. (P) 40 new bookings are entered. (Q) The table `passenger` gets a column `email`. (R) The file of `booking` grows by 2 blocks because of P. Which of them changes a schema?

:::step{why="New rows come, but the description of the table is the same."}
P changes only the **instance**.
:::

:::step{why="A new column changes the description."}
Q changes the conceptual **schema**.
:::

:::step{why="The file is longer, but its format and its order rules are the same."}
R changes no schema.
:::

:::answer
**Only Q.** Orders that change a schema are called **DDL** (data definition). Orders that work with rows, such as P, are **DML** (data manipulation).
:::
::::

:::pyq{id="cse-2026-2-cs-5" view="row" title="Match three schemas" tests="trick-start-with-files" depth="quick"}
:::

:::practice{id="nx-dbms-01-02-q01" view="row" title="Objects of the internal level" depth="quick"}
:::
:::practice{id="nx-dbms-01-02-q02" view="row" title="How many schemas?" depth="quick"}
:::

## What may change without breaking programs?

**Picture it:** you are the administrator and want to change something on a Friday evening.

Before you do it, you want to know who must work on Monday: nobody, you alone, or every programmer
of the railway. The answer depends on the level that you touch.

:::machine{#fig-change spec="dbms-01-change" depth="quick"}
:::

Look at what was rewritten each time. It is always the mapping **directly above** the change. If this mapping can rebuild the old picture, nothing higher up moves.

:::note{#rule-independence title="Rule: two kinds of data independence" depth="quick"}
- **Physical data independence:** the **internal** schema changes, the conceptual schema stays. The mapping between the two is rewritten.
- **Logical data independence:** the **conceptual** schema changes, the views and the programs stay. The mapping from the views to the tables is rewritten.
- The logical one is **harder** to reach: programs live from the logical structure, and a view cannot show data that is no longer there.
:::

::::example{#ex-split-table level="medium" title="Splitting a table" depth="quick"}
`student(roll, name, street, city)` becomes `student(roll, name)` and `address(roll, street, city)`. The mark sheet program reads a view `letter(name, street, city)`. What has to be rewritten, and which kind of independence is this?

:::step{why="There are two tables in place of one."}
The **conceptual** level changed.
:::

:::step{why="Nothing is lost: joining the two tables on `roll` gives the old rows."}
The old picture can be rebuilt.
:::

:::step{why="This rule says how the view is made from the tables."}
Only the rule of the view `letter` is rewritten.
:::

:::answer
The mapping of the view. The program stays: **logical** data independence.
:::
::::

**Spot it:** “without changing the application programs”, “is easier to achieve”, “immunity to change”.

:::trick{#trick-named-by-change title="The name says what changes" depth="quick"}
Physical independence survives a change of the **physical** schema. Logical independence survives a change of the **logical** schema.

- **Works when:** the question asks which kind a story shows. Find the level that was touched.
- **Fails when:** you name it after the part that stays the same. In physical independence it is the logical schema that stays.
- **Example:** “A file gets an index, no query is rewritten.” The physical level was touched: physical data independence.
:::

::::example{#ex-new-disk view="row" level="easy" title="The files move to a faster disk" adds="moving data is a physical change" depth="quick"}
All files are moved to a new disk. No program is changed. Which kind of independence do you see?

:::step{why="Only the place of the files is new."}
The **internal** level changed.
:::

:::step{why="Nothing else ever knew the place."}
Only the mapping from tables to files is rewritten.
:::

:::answer
**Physical** data independence.
:::

:::machine{#fig-x-new-disk spec="dbms-01-ex-new-disk" depth="quick"}
:::
::::

::::example{#ex-rename view="row" level="medium" title="A column gets a new name" adds="a view can keep an old name alive" depth="quick"}
The column `cgpa` of `student` is renamed to `grade`. Programs read the view `report(roll, cgpa)`. Must they change?

:::step{why="The table itself has another column name."}
The **conceptual** level changed.
:::

:::step{why="Its rule says: take `grade` and call it `cgpa`."}
The view can still show `cgpa`.
:::

:::answer
**No.** One line in the view is enough: logical data independence.
:::

:::machine{#fig-x-rename spec="dbms-01-ex-rename" depth="quick"}
:::
::::

::::example{#ex-which-break view="row" level="gate" title="Four changes on one evening" adds="what a view cannot rebuild breaks programs" depth="quick"}
All programs use views. Which change must reach some program that shows phone and marks? (P) A hash index is replaced by a B+ tree. (Q) `student` gets one more column. (R) The column `phone` is dropped. (S) `student` is split in two tables with the same key.

:::step{why="The change is on the internal level."}
P: the programs do not notice.
:::

:::step{why="The old views do not mention the new column."}
Q: the programs do not notice.
:::

:::step{why="A join gives the old table back."}
S: only the views are rewritten.
:::

:::step{why="The values are gone, and no rule can bring them back."}
R: programs that use the column must change.
:::

:::answer
Only **R**.
:::
::::

:::pyq{id="cse-1994-a-3-11" view="row" title="Which kind is easier?" tests="rule-independence" depth="quick"}
:::

:::practice{id="nx-dbms-01-02-q03" view="row" title="Which kind of independence?" depth="quick"}
:::

:::practice{id="nx-dbms-01-02-q04" view="row" title="Two editors, one database" depth="quick"}
:::
:::practice{id="nx-dbms-01-02-q05" view="row" title="Immune to a change of storage" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- External: views, many. Conceptual (logical): relations and rules, one. Internal (physical): files and indexes, one.
- Schema is the description, instance is the rows of this moment.
- The mapping directly above a change is rewritten. What it can rebuild, nobody higher up notices.
- Physical independence: the storage changes. Logical independence: the tables change.
- Logical independence is the harder one.
:::

Next: the conceptual level needs tables. How does a described world become tables? The first step is a drawing: the ER model.
