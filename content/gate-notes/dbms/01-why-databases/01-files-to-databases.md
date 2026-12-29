---
id: files-to-databases
subject: dbms
chapter: why-databases
title: "From files to a database"
order: 1
prerequisites: []
pyq_topics: [db/normalization]
est_minutes: 30
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch01_lessons.py, ch01_tricks.py and ch01_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch01_tricks.py."
  - "The terms checked against Silberschatz, Korth and Sudarshan, Database System Concepts (purpose of database systems), and Elmasri and Navathe, Fundamentals of Database Systems (hierarchical and network models). The two products in “world”: sqlite.org and the PostgreSQL documentation."
updated: "2026-12-28"
---

One seat is left on the train to Jaipur. Meera buys it at one counter, John buys it at another. Both get a ticket, and both tickets say **C1-13**.

Neither clerk made a mistake, and neither program stopped with an error. So who sold the seat twice?

:::why{#why}
- **The problem:** Many programs of one railway need the same facts: who travels, on which train, on which seat, and what is paid.
- **The obvious way:** Each program reads and writes the files it needs.
- **Where it hurts:** Two programs write at the same moment, a phone number stands in three files, a power cut leaves half of the work, and nobody checks the values.
- **The idea:** Store each fact once, and let **one program** look after it. All others ask that program.
:::

:::terms{#terms}
- **Database:** The data itself: related facts, stored so that they can be found again.
- **DBMS (database management system):** The program that looks after the data. PostgreSQL, MySQL and Oracle are DBMSs.
- **Database system:** Both together, with the programs that use them.
- **Redundancy:** One fact is stored in more than one place.
- **Inconsistency:** Two of those places say different things.
- **Data model:** The form in which facts are written down: as a tree, as linked records, or as tables.
:::

## Sell the last seat twice

You need nothing for this course except the habit of keeping lists. A booking program works in four small moves, and two counters use it:

1. Read how many seats are left.
2. Is the number more than 0? Then print a ticket.
3. Write the ticket into the booking file.
4. Write the number back, one smaller.

Each counter does this correctly. Watch what the two do **together**, then change the order yourself.

:::machine{#fig-seat spec="dbms-01-seat"}
:::

- The trouble is in the gap between reading and saving. In that time the number on the screen gets old.
- One after the other, all is well. But with files nothing makes the second counter wait.
- With a DBMS the counters may press their keys in any order. The second one gets its number later, and it is the right number.

## From many files to one keeper

Repair it yourself. Each try fails at one place, and the repair is the next try.

1. **A file for each counter,** joined every night. *Fails:* both files have sold seat C1-13. Which ticket is right?
2. **Use one file for all.** Now there is no copy. *Fails:* two programs write at the same time, and the second one wipes out the first.
3. **Write rules for all programmers:** lock the file, check the values, note every change. *Fails:* every program must keep every rule, and one that forgets is enough.
4. **Put the rules into one program,** and let nobody else touch the file.

That one program is the **DBMS**. The file behind it is the **database**.

The rest of this course follows this one booking system. You will draw it, turn it into tables, ask it questions, find its flaws and repair them. Then you make it
fast, let many people book at once, crash it, and bring it back.

:::intuition{#picture title="Keep this picture" depth="quick"}
A shop without a counter: everybody walks into the store room and takes things. Now add a counter with one storekeeper. You say what you want, and only the
storekeeper goes in. The store room is the database. The storekeeper is the DBMS.
:::

:::world{#world}
- **Your phone:** Many apps keep their data in [SQLite](https://www.sqlite.org/whentouse.html), a DBMS that is a small library inside the app.
- **A server for many users:** [PostgreSQL](https://www.postgresql.org/docs/current/tutorial-arch.html) runs as a program of its own. Every website and every counter sends it a request, and only PostgreSQL touches the files.
- **Trees today:** Folders on a disk, web pages and JSON files are trees. They have the same trouble with things that belong in two places.
:::

## What breaks with plain files?

**Picture it:** you get a story, not a definition. “After the update the two reports show different phone numbers.” “One of the two bookings has disappeared.” Your task
is to give the trouble its name, and to know what a DBMS does against it.

You have seen the first trouble, two writers at once. Here are the other three. Stop at the step where the wrong value appears.

:::machine{#fig-files spec="dbms-01-files" depth="quick"}
:::

:::note{#rule-trouble title="Rule: four troubles, four repairs" depth="quick"}
| What you see | Its name | What helps |
|---|---|---|
| two copies say different things | redundancy, then inconsistency | each fact stored **once** |
| two people write, one change is lost | concurrent access anomaly | the **lock manager** |
| half of a change is stored | atomicity problem | the **log** |
| an impossible value is stored | integrity problem | **constraints**, stored with the data |
:::

::::example{#ex-exam-hall level="medium" title="Name the trouble" depth="quick"}
The railway keeps two files: `seats(pnr, seat_no)` for the counters and `chart(pnr, seat_no, name)` for the ticket checker.

Booking 4101 moves from seat C1-12 to C1-13. A program changes `seats`, then the machine is switched
off. In `chart` booking 4101 still has C1-12. Which troubles are here?

:::step{why="The same fact is in both files."}
The seat of booking 4101 stands twice: **redundancy**.
:::

:::step{why="One file says C1-13, the other says C1-12."}
The two copies disagree: **inconsistency**.
:::

:::step{why="The work stopped in the middle, and nothing took it back."}
Only half of the change was made: an **atomicity** problem.
:::

:::answer
Three. No two people wrote at the same time, so concurrency is **not** one of them.
:::
::::

**Spot it:** a story about a railway, a bank or a hospital, and options such as redundancy, atomicity, integrity, isolation.

:::trick{#trick-count-writers title="Count the copies, then the writers" depth="quick"}
Ask two questions in this order. Is the fact stored twice? Are two people writing at once? If both answers are no, the work stopped half-way, or a rule was missing.

- **Works when:** the story names one thing that went wrong.
- **Fails when:** several things go wrong together. Then every “yes” counts.
- **Example:** “A fare of −1180 was stored.” One copy, one writer, nothing stopped: a missing rule, so integrity.
:::

::::example{#ex-spelling view="row" level="easy" title="One passenger, two spellings" adds="the copies need not look equal to be copies of one fact" depth="quick"}
The booking file says `Ravi Kumar`, the refund file says `R. Kumar`. A program looks for the refund of `Ravi Kumar` and finds none. What is the trouble?

:::step{why="Two files hold the name of one passenger."}
The name is stored twice: redundancy.
:::

:::step{why="The program compares letters, so it believes that there are two people."}
The two names differ: inconsistency.
:::

:::answer
**Redundancy that became inconsistency.** The repair is one place for the name, and a passenger number everywhere else.
:::

:::machine{#fig-x-spelling spec="dbms-01-ex-spelling" depth="quick"}
:::
::::

::::example{#ex-seat view="row" level="medium" title="Three counters, two seats" adds="the loss grows with the number of writers" depth="quick"}
Two seats are left. Three counters read the number, and then all three save. How many tickets are printed, and what does the file say at the end?

:::step{why="All three read before anybody saved."}
Every screen shows 2, which is more than 0. So **3** tickets are printed.
:::

:::step{why="Each program writes its own old number minus one."}
Each writes $2 - 1 = 1$, one over the other.
:::

:::answer
**3 tickets for 2 seats, and the file says 1 seat is left.** A fourth passenger can still buy it. This is the concurrent access anomaly.
:::
::::

::::example{#ex-layout view="row" level="gate" title="A new field in the file" adds="the program itself can depend on the file" depth="quick"}
A program reads “the third field of each line” as the amount to pay. Somebody adds a phone number as the second field. Which property was missing: atomicity, data independence or integrity?

:::step{why="Nobody typed anything wrong."}
Every value in the file is right.
:::

:::step{why="The program knows **where** the field stands, not what it is called."}
The layout moved, and the program did not.
:::

:::answer
**Data independence.** With a DBMS the program names the column, and the place is looked up. The next lesson is about this.
:::

:::machine{#fig-x-layout spec="dbms-01-ex-layout" depth="quick"}
:::
::::

::::example{#ex-not-cured view="row" level="gate" title="What a DBMS does not cure" adds="a DBMS keeps rules, it does not know the truth" depth="quick"}
Which of these can happen in a correct DBMS too? (P) A phone number is stored in two tables and changed in one. (Q) The payment is stored, its booking is not, because the power failed between them. (R) A clerk types 450 where the paper says 540.

:::step{why="The designer decides how often a fact is stored. The DBMS does not forbid two copies."}
P can happen.
:::

:::step{why="The log takes unfinished work back."}
Q cannot happen.
:::

:::step{why="450 is more than 0, so no constraint is broken."}
R can happen.
:::

:::answer
**P and R.** Against P helps good design, the subject of normalization.
:::
::::

:::practice{id="nx-dbms-01-01-q01" view="row" title="A bill paid by two phones" depth="quick"}
:::
:::practice{id="nx-dbms-01-01-q02" view="row" title="What comes with a DBMS?" depth="quick"}
:::
:::practice{id="nx-dbms-01-01-q03" view="row" title="The DBMS and the database" depth="quick"}
:::

## Which data model is this?

**Picture it:** Asha booked the trains 29101 and 29205. Ravi booked 29101 too. You want to write these facts down so that both questions are easy: “which trains did Asha book?” and “who
booked 29101?”.

Three answers were built, one after the other, and each repairs what hurt in the one before.

:::machine{#fig-models spec="dbms-01-models" depth="quick"}
:::

- **Hierarchical:** a tree. A record has **one** parent, so a train hangs under each of its passengers, once for every passenger.
- **Network:** records with links. A record may have **several** owners, so each train stands once. The program follows the links by hand.
- **Relational:** tables. No links at all: two rows belong together when they hold **equal values**.

:::note{#rule-models title="Rule: how each model stores a fact once" depth="quick"}
| Model | Looks like | Instead of a second copy |
|---|---|---|
| hierarchical | a tree | a **virtual record**: a pointer to the one real record |
| network | a graph | one record, **linked** to several owners |
| relational | tables | tables are split (**normalization**) and joined by equal values |
:::

::::example{#ex-warehouse level="medium" title="From a sentence to the model" depth="quick"}
“Each part is stored once. The records of the suppliers point to the parts that they deliver, and a part may have many suppliers. A program starts at a supplier and
follows the pointers.” Which data model is this?

:::step{why="The records are joined by pointers, so the model is not relational."}
It is hierarchical or network.
:::

:::step{why="Many suppliers may deliver one part, but a tree allows one parent only."}
It is not hierarchical.
:::

:::answer
The **network** model.
:::
::::

**Spot it:** “tree”, “parent”, “owner and member”, “pointer”, “set of tables”, or the question how a model avoids storing something twice.

:::trick{#trick-owners title="How many parents may a record have?" depth="quick"}
Count the parents a record may have. One: hierarchical. Many: network. If records do not point at each other at all, it is relational.

- **Works when:** the text describes how records are connected.
- **Fails when:** only the diagram on paper is meant. An ER diagram also shows links, and it is stored as tables.
- **Example:** “An employee record belongs to a department record and to a project record.” Two owners, so network.
:::

::::example{#ex-folders view="row" level="easy" title="One report, two folders" adds="a tree you use every day" depth="quick"}
A report belongs into the folder of a project and into the folder of a course. The folders of a disk form a tree. What are your two choices, and what does each cost?

:::step{why="A file has one parent folder."}
With a copy in each folder, two versions can disagree.
:::

:::step{why="The second folder holds only a pointer to the file."}
With a shortcut there is one real file.
:::

:::answer
**A copy or a pointer.** The hierarchical model has the same choice, and calls the pointer a virtual record.
:::

:::machine{#fig-x-folders spec="dbms-01-ex-folders" depth="quick"}
:::
::::

::::example{#ex-tree-count view="row" level="medium" title="Counting the records of a tree" adds="the price of a tree is a number" depth="quick"}
Four students take courses: S1 takes C1 and C2, S2 takes C1, C2 and C3, S3 takes C1, S4 takes C3. The tree has the students on top. How many records does it hold, and how many of them are copies?

:::step{why="Every student is a root of the tree."}
4 records for the students
:::

:::step{why="Each “takes” brings one child."}
$2 + 3 + 1 + 1 = 7$ records for the courses
:::

:::step{why="Only 3 of the courses are different."}
$7 - 3 = 4$ of them are copies.
:::

:::answer
**11 records, 4 of them copies.** The network model stores $4 + 3 = 7$ records and 7 links.
:::

:::machine{#fig-x-tree spec="dbms-01-ex-tree" depth="quick"}
:::
::::

::::example{#ex-turned view="row" level="gate" title="The same tree upside down" adds="turning a tree moves the copies, it does not remove them" depth="quick"}
Take the same facts, now with the 3 courses on top and the students below. Does this tree hold fewer records, and are there fewer copies?

:::step{why="Now the courses are the roots."}
3 records for the courses
:::

:::step{why="The children are still the 7 “takes”."}
$3 + 7 = 10$ records in all
:::

:::step{why="Only 4 of the students are different."}
$7 - 4 = 3$ copies of students
:::

:::answer
One record fewer, but the copies are still there. A many-to-many fact never fits into one tree without copies or pointers.
:::
::::

:::pyq{id="cse-1992-b-13-a" view="row" title="One line for each of three models" tests="rule-models" depth="quick"}
:::

:::practice{id="nx-dbms-01-01-q04" view="row" title="A hospital as a tree" depth="quick"}
:::
:::practice{id="nx-dbms-01-01-q05" view="row" title="Three models, four statements" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- The **database** is the data. The **DBMS** is the program that looks after it.
- Files bring four troubles: copies that disagree, writers at the same time, half-done changes, values that break a rule.
- Against them: each fact once, locks, the log, constraints.
- Hierarchical: one parent, virtual records. Network: several owners, links. Relational: tables and equal values.
- A many-to-many fact in one tree needs copies or pointers.
:::

Next: the DBMS stands between the programs and the files. How can the files change without a program noticing? Three levels answer that.
