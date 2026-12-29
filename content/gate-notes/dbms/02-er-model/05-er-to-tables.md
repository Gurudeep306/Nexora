---
id: er-to-tables
subject: dbms
chapter: er-model
title: "From the diagram to tables"
order: 5
prerequisites: []
pyq_topics: [db/er]
est_minutes: 36
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch02_tricks.py."
  - "The mapping rules checked against Silberschatz, Korth and Sudarshan, Database System Concepts (reduction to relational schemas), and Elmasri and Navathe, Fundamentals of Database Systems (ER-to-relational mapping algorithm)."
updated: "2026-12-26"
---

The drawing hangs on the wall and everybody agrees with it. But a database has no boxes and no diamonds. It has tables, and every cell holds one value. The boxes are easy. Where do you put a diamond?

:::why{#why}
- **The problem:** Two boxes become two tables. The connection between them has no place yet.
- **The obvious way:** Make a table for every symbol, for diamonds too.
- **Where it hurts:** It works, but each question about the passenger of a booking then has to look into three tables.
- **The idea:** If one side has **at most one** partner, a single column holds it. Only M:N needs a table of its own.
:::

:::terms{#terms}
- **Table (relation):** Named columns and rows. Each cell holds one value or NULL.
- **NULL:** An empty cell: no value, or an unknown one.
- **Primary key:** The key chosen to find a row. It is underlined and is never NULL.
- **Foreign key:** A column that holds the key of a row in another table. It is the diamond, written as a value.
- **To merge:** To put two things into one table.
:::

## One more column

You have the diagram: each booking is made by one passenger. Write the two boxes as tables. Then look for a place for *made by*.

:::machine{#fig-one-column spec="dbms-02-one-column" depth="quick"}
:::

- At Passenger it fails: a cell cannot hold two bookings.
- At Booking it works, because the ratio promises **at most one** passenger for each booking.

## Four ratios, one question

Ask each side: “how many partners can one of you have?”

1. **At most one on one side (N:1):** that side takes the column.
2. **At most one on both sides (1:1):** either side can take it. Take the one that is total, and no cell stays empty.
3. **Many on both sides (M:N):** no side can. Each pair gets a row, in a new table.

The key that travels is always the key of the **other** side. It arrives as a foreign key.

:::intuition{#picture title="Keep this picture" depth="quick"}
A name tag. If each child has one school, write the school on the child’s tag. If children had many schools and schools many children, you would need a separate list of pairs.
:::

:::world{#world}
- **An online shop:** The table of orders has a column `customer_id`. This is a folded 1:N diamond.
- **Followers:** A social network stores a table of pairs (who, whom). M:N, so nothing shorter is possible.
- **Tools do it for you:** Design programs turn a diagram into tables by these very rules. To check the result you have to know them.
- **SQL:** How the tables are declared is the subject of the SQL lessons on `CREATE TABLE` and keys.
:::

## Where does the relationship go?

**Picture it:** the question gives you a ratio and a participation and asks whether the table of the relationship can be merged with the table of A.

Imagine one row of A, with one free cell at its end. Can the partner always be
written into it?

:::machine{#fig-place spec="dbms-02-place" depth="quick"}
:::

:::note{#rule-place title="Rule: the diamond becomes a column or a table" depth="quick"}
| Ratio from A to B | Where | Key |
|---|---|---|
| N:1 | column in **A** | the key of A stays |
| 1:N | column in **B** | the key of B stays |
| 1:1 | column in either, best in the **total** side | stays, and the column is unique |
| M:N | **own table** with both keys | both keys together |

Attributes of the diamond go where the diamond goes. If the side with the column is **partial**, some cells are NULL.
:::

::::example{#ex-college level="medium" title="A small college" depth="quick"}
`Student(roll, name)`, `Hostel(hid, warden)`, `Club(cid, title)`. A student lives in at most one hostel. Students join clubs, M:N, since a certain date. Write all tables.

:::step{why="Each box gets a table."}
Three tables: Student, Hostel, Club
:::

:::step{why="*lives in* is N:1 from Student."}
Student gets the column `hid`.
:::

:::step{why="*joins* is M:N with an attribute."}
It gets its own table with both keys and `since`.
:::

:::answer
Student(**roll**, name, hid), Hostel(**hid**, warden), Club(**cid**, title), joins(**roll, cid**, since): **4 tables**.
:::
::::

**Spot it:** “can the relational table for R be merged with that of A”, “which table holds the foreign key”.

:::trick{#trick-one-free-cell title="One free cell in a row of A" depth="quick"}
R merges with A when each A has **at most one** partner. Read the ratio from A: it must end in “to-one”. Total means that the cell is never empty.

- **Works when:** the question asks where R can go.
- **Fails when:** the ratio is read from the wrong side. “One-to-many from A to B” means that an A has **many** partners.
- **Example:** Order to Customer is N:1. The customer number goes into the order.
:::

:::trick{#trick-mn-both-keys title="M:N: both keys, and nothing else in the key" depth="quick"}
The table of an M:N relationship has the keys of both sides. Together they are its key. The attributes of the diamond are plain columns.

- **Works when:** the same pair cannot happen twice.
- **Fails when:** it can, as for a guest who comes back. Then the date has to join the key.
- **Example:** takes(roll, cid, marks) has the key {roll, cid}.
:::

::::example{#ex-ticket view="row" level="easy" title="A diamond with a date" adds="the attribute goes where the diamond goes" depth="quick"}
Members borrow books, M:N, and each loan has a due date. Which columns has the table of *borrows*, and what is its key?

:::step{why="An M:N table holds the keys of both boxes."}
`mid` and `isbn` come in.
:::

:::step{why="The date hangs on the diamond."}
`due` comes in too.
:::

:::answer
borrows(**mid, isbn**, due).
:::

:::machine{#fig-x-ticket spec="dbms-02-ex-ticket" depth="quick"}
:::
::::

::::example{#ex-boss view="row" level="medium" title="A boss is an employee too" adds="a table can point to itself" depth="quick"}
Each employee reports to at most one other employee. How is this N:1 relationship from Employee to Employee stored?

:::step{why="The many side is Employee."}
Employee gets one more column.
:::

:::step{why="It holds the key of the other side, which is Employee again."}
The column is an `eid` under a new name.
:::

:::answer
Employee(**eid**, ename, …) with a column for the boss’s `eid`. For the person at the top it is **NULL**.
:::

:::machine{#fig-x-boss spec="dbms-02-ex-boss" depth="quick"}
:::
::::

::::example{#ex-heads view="row" level="gate" title="Which side takes the key?" adds="in a 1:1 the total side is the better place" depth="quick"}
Every department has one head, a teacher. Most teachers are no head. 90 teachers, 6 departments. Compare the two places for the foreign key.

:::step{why="In Teacher, only the 6 heads fill the column."}
$90 - 6 = 84$ cells are NULL.
:::

:::step{why="In Dept, every department has a head."}
0 cells are NULL.
:::

:::answer
In **Dept**, the total side. The column is also unique: no teacher heads two.
:::

:::machine{#fig-x-heads-table spec="dbms-02-ex-heads-table" depth="quick"}
:::
::::

:::pyq{id="cse-2017-2-cs-17" view="row" title="Can R be merged with A?" tests="trick-one-free-cell" depth="quick"}
:::

:::practice{id="nx-dbms-02-05-q01" view="row" title="A column in which table?" depth="quick"}
:::
:::practice{id="nx-dbms-02-05-q02" view="row" title="Empty cells" depth="quick"}
:::

## Weak entities, multivalued attributes, ISA

**Picture it:** the boxes and diamonds are done, and three symbols with a double border or a triangle are left.

Each of them has one thing in common: a key is **carried along** into another table, and becomes part of the key there, or the whole
key.

:::machine{#fig-others spec="dbms-02-others" depth="quick"}
:::

:::note{#rule-others title="Rule: what the special symbols become" depth="quick"}
| Symbol | Table | Key |
|---|---|---|
| weak entity set | own table, with the owner’s key; the double diamond vanishes | owner’s key + partial key |
| multivalued attribute | **own table**, one row for each value | key + the value |
| composite attribute | no table: only its **parts** become columns | |
| derived attribute | nothing: it is worked out | |
:::

A triangle can be stored in three ways. Play all three with the same four people.

:::machine{#fig-isa-tables spec="dbms-02-isa-tables" depth="quick"}
:::

::::example{#ex-hotel level="medium" title="A hotel with everything" depth="quick"}
`Hotel(hno, name)` has several phones. `Room` is weak, with number `rno` and `beds`. A room has an address label made of floor and wing. Write the tables.

:::step{why="It is a strong box."}
Hotel(**hno**, name)
:::

:::step{why="`phone` is multivalued."}
Hotel_phone(**hno, phone**)
:::

:::step{why="It is a weak box, and a composite attribute leaves only its parts."}
Room(**hno, rno**, beds, floor, wing)
:::

:::answer
**3 tables.** The double diamond has none: `hno` in Room says it already.
:::
::::

**Spot it:** a double border anywhere in the diagram, or “each member can have several …”.

:::trick{#trick-double-border-key title="A double border: the key moves in" depth="quick"}
A double **oval** and a double **rectangle** each become a table whose key begins with the key of the box beside it. A double **diamond** becomes nothing.

- **Works when:** you write down or count tables.
- **Fails when:** a double **line** is meant. It is no table, it only says that a cell may not be NULL.
- **Example:** Book with authors (double oval): Book, Book_author(isbn, author).
:::

::::example{#ex-phones view="row" level="easy" title="Phones and an address" adds="parts are columns, several values are rows" depth="quick"}
A clinic has the key `cno`, an address made of street and city, and several phones. How many tables, and which columns?

:::step{why="Of a composite attribute only the parts are stored."}
`street` and `city` are columns of Clinic.
:::

:::step{why="A multivalued attribute has one row for each value."}
A second table has `cno` and `phone`.
:::

:::answer
**2 tables**. The word `address` appears in none of them.
:::

:::machine{#fig-x-phones spec="dbms-02-ex-phones" depth="quick"}
:::
::::

::::example{#ex-weak-loan view="row" level="medium" title="A weak box with two relationships" adds="only the identifying diamond vanishes for free" depth="quick"}
Line is weak with owner Bill, and each line is of one Item. Write the table of Line.

:::step{why="Line is weak and borrows the key of Bill."}
`bno` and `lno` form the key.
:::

:::step{why="*of* is N:1 from Line to Item."}
Line gets the column `ino`.
:::

:::answer
Line(**bno, lno**, count, ino). In all 3 tables.
:::

:::machine{#fig-x-weak-loan spec="dbms-02-ex-weak-loan" depth="quick"}
:::
::::

::::example{#ex-isa-choose view="row" level="gate" title="Which way for a triangle?" adds="the setting decides which way is possible" depth="quick"}
Employees are drivers or cooks. Some are both, and some are neither. Which of the three ways loses or doubles data?

:::step{why="Only Driver and Cook have tables."}
Who is neither has no table. Who is both has the name twice.
:::

:::step{why="Each box has a table."}
Everybody has a row in Employee.
:::

:::step{why="One table holds all."}
Nobody is lost, but there are NULLs.
:::

:::answer
The way with **only the kinds** fails. It needs **total and disjoint**.
:::
::::

:::practice{id="nx-dbms-02-05-q03" view="row" title="Tables of a school" depth="quick"}
:::

:::practice{id="nx-dbms-02-05-q04" view="row" title="The key of a table of values" depth="quick"}
:::
:::practice{id="nx-dbms-02-05-q05" view="row" title="Columns of a small design" depth="quick"}
:::


## The booking office becomes eight tables

In the lesson on weak entity sets the office was drawn: 8 boxes and 11 diamonds. You know every rule for it now.

:::machine{#fig-eight spec="dbms-02-eight" depth="quick"}
:::

These eight tables stay with you until the end of the course. Each is there because some fact has no other place.

| Table | Key | Why it is there |
|---|---|---|
| `station` | code | the city of a station is a fact about the station, not about a train |
| `train` | train_no | name and time are the same on every day |
| `fare` | train_no, class | the price belongs to a class, not to a seat |
| `seat` | train_no, seat_no | a seat exists before anybody books it |
| `run` | train_no, day | the seats left are counted for each day |
| `passenger` | pid | a phone number is written once, not in each booking |
| `booking` | pnr | it joins passenger, run and seat |
| `payment` | pay_id | one booking can be paid and later refunded |

- `booking` has **one** column `train_no`, although two diamonds bring it. The seat must be in the train of the run, so one value serves both.
- The rule without a symbol, “a seat is sold once for a day”, becomes a rule on three columns: no two bookings share train, day and seat. The next chapter teaches such rules.

:::summary{#summary title="On one screen"}
- Each strong box is a table. Composite attributes give their parts, derived ones nothing.
- N:1 is a column on the many side. 1:1 is a column on either side, best on the total one.
- M:N is a table of its own, with both keys as its key.
- A weak box is a table with the owner’s key. A multivalued attribute is a table with the key and the value.
- The double diamond never gets a table.
- A triangle: a table for each box always works.
:::

Next: you can write down all the tables. Exams often ask only for a number: the smallest one possible.
