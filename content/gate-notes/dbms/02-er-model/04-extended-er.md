---
id: extended-er
subject: dbms
chapter: er-model
title: "Kinds of things: ISA and aggregation"
order: 4
prerequisites: []
pyq_topics: []
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "Specialisation, generalisation, their constraints and aggregation checked against Silberschatz, Korth and Sudarshan, Database System Concepts (extended E-R features), and Elmasri and Navathe, Fundamentals of Database Systems (the enhanced ER model)."
updated: "2026-12-26"
---

Asha studies in the fourth year and teaches the first year. She is in the list of students and in the list of teachers, with one phone number in each. On Monday the number changes. On Friday the office calls the wrong one.

:::why{#why}
- **The problem:** A student is a person, a teacher is a person, and somebody can be both.
- **The obvious way:** Two separate boxes, each with name and phone.
- **Where it hurts:** The same facts stand twice. And nothing shows that the two Ashas are one person.
- **The idea:** One box for what all share, and below it a box for each kind, with only what is special.
:::

:::terms{#terms}
- **ISA:** Read “is a”. A student **is a** person. It is drawn as a triangle.
- **Superclass, subclass:** The upper set (Person) and the lower sets (Student, Teacher).
- **Inheritance:** The lower set has all attributes and relationships of the upper one.
- **Specialisation, generalisation:** You go down and split a set, or you go up and join sets. The drawing is the same.
- **Aggregation:** A relationship with its boxes is treated as **one** box.
:::

## What two lists share

This lesson is not named in the GATE syllabus. The table lessons after it use the triangle, and design interviews ask for it.

:::machine{#fig-shared spec="dbms-02-shared" depth="quick"}
:::

- What is true for all persons goes **up**: name, phone.
- What only one kind has stays **down**: CGPA, salary.

## Below the triangle

Three tries to draw it.

1. **An attribute `kind` at Person.** *Fails:* where does the CGPA go? A teacher has none, and a guard has none.
2. **A diamond “is” between Student and Person.** *Fails:* a diamond joins two **different** things. Here it is one and the same person, seen twice.
3. **A new symbol, the triangle.** The set below is a **part** of the set above. It has the same key.

:::machine{#fig-triangle spec="dbms-02-triangle" depth="quick"}
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A family of drawers. The big drawer says “person”. Inside are two smaller ones, “student” and “teacher”. What is written on the big drawer is true for everything in it.
:::

:::world{#world}
- **A bank account:** Savings and current accounts share a number and a balance. Only one has an interest rate, only the other an overdraft.
- **Classes in Java or Python:** `class Student extends Person` is the same idea. A database has no `extends`, so the next lesson turns it into tables.
- **An online order:** Card, UPI and cash are kinds of payment. Each needs other details.
:::

## Disjoint or overlapping, total or partial?

**Picture it:** the triangle is drawn, but two questions are still open. May Asha stand in both small boxes? May Kiran, a guard, stand in none? People often mix these questions up, because both sound like “who is allowed?”. Send
four people through the triangle.

:::machine{#fig-isa spec="dbms-02-isa" depth="quick"}
:::

:::note{#rule-isa title="Rule: two switches, four settings" depth="quick"}
| | At most one kind: **disjoint** | Several kinds: **overlapping** |
|---|---|---|
| At least one kind: **total** | exactly one | one or more |
| Perhaps none: **partial** | none or one | any number |

The two answers do not depend on each other. Total is drawn with a double line from the upper box to the triangle. Disjoint is often marked with a **d**, overlapping with an **o**.
:::

::::example{#ex-vehicles level="medium" title="Vehicles at a gate" depth="quick"}
Each vehicle at the gate is a car or a bike. Nothing is both, and nothing else may come in. Choose the setting. What changes when buses come too, without a box of their own?

:::step{why="No vehicle can be in both."}
It is disjoint.
:::

:::step{why="No vehicle may be in none."}
It is total.
:::

:::step{why="A bus is a vehicle, and it stands in none of the two boxes."}
With the bus, total becomes partial.
:::

:::answer
**Disjoint and total**, with buses **disjoint and partial**.
:::
::::

**Spot it:** “every … is either … or …”, “may be both”, “specialisation is total”, a double line at a triangle.

:::trick{#trick-both-and-none title="Look for one in both and one in none" depth="quick"}
Try to find an example in **both** boxes: if it is allowed, overlapping. Then try to find one in **none**: if it is allowed, partial.

- **Works when:** the story names the kinds.
- **Fails when:** you look at today’s people only. The rule speaks about all who may ever come.
- **Example:** Employees who are engineers or managers; some are both, drivers are neither: overlapping and partial.
:::

::::example{#ex-accounts view="row" level="easy" title="Savings or current" adds="a rule of the bank, not of today’s data" depth="quick"}
Each account is a savings account or a current account, never both. Which setting fits, and which accounts would be refused?

:::step{why="An account that is both is refused."}
It is disjoint.
:::

:::step{why="An account that is neither is refused."}
It is total.
:::

:::answer
**Disjoint, total.** Each account has exactly one kind.
:::

:::machine{#fig-x-accounts spec="dbms-02-ex-accounts" depth="quick"}
:::
::::

::::example{#ex-overlap view="row" level="medium" title="At least how many in both?" adds="total lets you count the overlap" depth="quick"}
There are 10 persons, 7 students and 5 teachers. The specialisation is total. How many are both?

:::step{why="It is total: nobody is in none."}
Student and Teacher together cover all 10.
:::

:::step{why="In $7 + 5$ each person in both was counted twice."}
$7 + 5 - 10 = 2$ are in both.
:::

:::answer
Exactly **2**. So it cannot be disjoint.
:::

:::machine{#fig-x-overlap spec="dbms-02-ex-overlap" depth="quick"}
:::
::::

::::example{#ex-bounds view="row" level="gate" title="The same numbers, but partial" adds="without “total” there is only a range" depth="quick"}
Again 10 persons, 7 students, 5 teachers, but the specialisation may be partial. What is the smallest and the largest possible number in both?

:::step{why="Spread them out over all 10 places."}
At least $7 + 5 - 10 = 2$ are in both.
:::

:::step{why="Put all teachers among the students."}
At most $\min(7, 5) = 5$ are in both.
:::

:::step{why="Then the teachers add nobody new."}
$10 - 7 = 3$ are in none.
:::

:::answer
Between **2 and 5**.
:::
::::

:::practice{id="nx-dbms-02-04-q01" view="row" title="Books of a library" depth="quick"}
:::
:::practice{id="nx-dbms-02-04-q02" view="row" title="Employees of three kinds" depth="quick"}
:::

## A relationship on a relationship

**Picture it:** Asha works on the robot, and Meera guides her **there**. On the app somebody else guides her.

The guide is not a fact about Asha, and not about the robot. It belongs to the diamond “works on”. But a line from a diamond to
a diamond is not allowed.

:::machine{#fig-aggregation spec="dbms-02-aggregation" depth="quick"}
:::

:::note{#rule-aggregation title="Rule: when a frame is needed" depth="quick"}
- A relationship takes part in another relationship: put a **frame** around it, and use the frame like a box.
- The key of the frame is the key of the framed relationship.
- Some pairs may have no partner outside. One diamond with three lines cannot say that.
:::

::::example{#ex-sponsor level="medium" title="A sponsor for a team at an event" depth="quick"}
Teams play at events. Some of these appearances have a sponsor, others do not. Draw it.

:::step{why="The first fact is: a team plays at an event."}
Draw an M:N diamond between Team and Event.
:::

:::step{why="A sponsor pays for one appearance."}
Sponsor is joined to the **pair** (team, event).
:::

:::step{why="Not every pair has a sponsor."}
One diamond with three lines would not fit.
:::

:::answer
A frame around Team, *plays at*, Event, and a diamond *sponsors* between the frame and Sponsor.
:::
::::

**Spot it:** “for each such assignment”, “monitors the work of … on …”, a dashed box around a diamond.

:::trick{#trick-has-the-pair-first title="Does the pair exist before the third?" depth="quick"}
Can the pair stand alone, before the third thing comes? If yes, frame it (aggregation). If the fact makes no sense without the third, use one ternary diamond.

- **Works when:** three things take part in one story.
- **Fails when:** the third thing is only a value, such as a date: an attribute.
- **Example:** “Doctor treats patient. A nurse may assist the treatment.” The treatment stands without the nurse: a frame.
:::

::::example{#ex-no-guide view="row" level="easy" title="A pair without a guide" adds="one diamond with three lines needs all three" depth="quick"}
Asha works on the app, but nobody guides her there yet. How do the two designs store this?

:::step{why="One table (student, project, teacher) has a cell for the teacher."}
The row has an empty teacher.
:::

:::step{why="With two tables, works on and guides, the pair stands in the first."}
The second has no row for it, and no cell is empty.
:::

:::answer
With the frame **nothing is empty**, and nothing is lost.
:::

:::machine{#fig-x-no-guide spec="dbms-02-ex-no-guide" depth="quick"}
:::
::::

::::example{#ex-frame-table view="row" level="medium" title="The frame has a key" adds="the framed relationship lends its key" depth="quick"}
Student (`roll`), Project (`pno`), works on is M:N. Each such pair has at most one guide, a Teacher (`tid`). What is the key of *guides*?

:::step{why="They find the framed pair."}
{`roll`, `pno`} is the key of the frame.
:::

:::step{why="There is at most one teacher for each pair."}
The teacher is not needed in the key.
:::

:::answer
**{roll, pno}**, and `tid` is one more column.
:::

:::machine{#fig-x-frame-table spec="dbms-02-ex-frame-table" depth="quick"}
:::
::::

::::example{#ex-frame-many view="row" level="gate" title="Several guides for one pair" adds="a new ratio changes the key" depth="quick"}
The rule changes: a pair may have several guides, and a teacher may guide many pairs. What is the key of *guides* now? Which rows must exist in *works on* before a row of *guides* can?

:::step{why="*guides* has many on both sides."}
Its table needs both keys.
:::

:::step{why="The frame’s key is {`roll`, `pno`}."}
The key is {`roll`, `pno`, `tid`}.
:::

:::step{why="The pair must be there first."}
Nobody can guide a pair that does not work.
:::

:::answer
**{roll, pno, tid}**, and (`roll`, `pno`) must exist in *works on*.
:::
::::

:::practice{id="nx-dbms-02-04-q03" view="row" title="Frame or three lines?" depth="quick"}
:::
:::practice{id="nx-dbms-02-04-q04" view="row" title="Statements about the extended model" depth="quick"}
:::

:::practice{id="nx-dbms-02-04-q05" view="row" title="One person in the tables of kinds" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- ISA: the lower set is a part of the upper one, with the same key. It inherits everything.
- Disjoint or overlapping: may somebody be in both? Total or partial: may somebody be in none?
- The two answers are independent: four settings.
- Total: the kinds together cover all, so overlaps can be counted.
- Aggregation frames a relationship and treats it as a box. Its key is the key of the relationship.
:::

Next: the drawing is complete. Now every symbol has to become a table, or a column in one.
