---
id: relationships
subject: dbms
chapter: er-model
title: "Relationships: how many, and who must"
order: 2
prerequisites: []
pyq_topics: [db/er]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch02_lessons.py, ch02_tricks.py and ch02_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch02_tricks.py."
  - "Cardinality, participation and the notations after Silberschatz, Korth and Sudarshan, Database System Concepts, the authors’ slides of chapter 6 (https://cse.iitkgp.ac.in/~ksrao/pdf/dbms-22/ch6.pdf)."
  - "And after P. Chen, The Entity-Relationship Model: Toward a Unified View of Data, 1976 (https://www.comp.nus.edu.sg/~lingtw/papers/tods76.chen.pdf)."
updated: "2026-12-29"
---

A diamond joins Booking and Passenger. That is all it says. May one booking belong to two passengers? May a passenger have no booking at all?

The booking office knows the answers at once. The diagram does not say them, and
the first wrong row is already on its way.

:::why{#why}
- **The problem:** “Passengers make bookings” does not say how many, and does not say who must.
- **The obvious way:** Write the rule beside the diagram as a sentence.
- **Where it hurts:** “A booking has one passenger.” At most one? Exactly one? Two readers build two different databases.
- **The idea:** Two marks on each line. One says **at most how many**, the other says **at least one or not**.
:::

:::terms{#terms}
- **Relationship set:** The set of all pairs that belong together now, such as (4101, Asha), (4102, Asha).
- **Cardinality ratio:** At most how many partners: 1:1, 1:N, N:1, M:N.
- **Total participation:** Every entity has **at least one** partner. A double line.
- **Partial participation:** Some entities may have none. A single line.
- **(min, max):** Both answers in one pair, written next to the entity set it counts.
- **Degree:** How many entity sets meet in one diamond: 2 is binary, 3 is ternary.
:::

## A relationship is a set of pairs

You can draw boxes, ovals and diamonds. Now look **inside** a diamond: there is nothing but a list of pairs. Count at each dot how many lines it has.

:::machine{#fig-minmax spec="dbms-02-minmax" depth="quick"}
:::

- The **fewest** lines at a dot answer the question “who must?”.
- The **most** lines answer “how many?”.
- One day proves nothing about the rule. Today Asha has two lines, and the rule may allow a hundred.

## One rule, four notations

Say the rule as two full sentences before you draw anything:

1. One **booking** has how many passengers, at least and at most? One, and one.
2. One **passenger** has how many bookings? None or more, and no upper limit.

:::machine{#fig-notations spec="dbms-02-notations" depth="quick"}
:::

Now the trap. In Chen’s diagram the **1** of “one passenger” stands at the **Passenger** end. In (min, max) the same fact is written at the **Booking** end, because the pair counts the lines of a booking.

- Letters and arrows: read **across** to the other side.
- (min, max): read **here**, at the box.

:::intuition{#picture title="Keep this picture" depth="quick"}
Two groups of people, and strings between them. The cardinality says how many strings one hand may hold. The participation says whether an empty hand is allowed.
:::

:::world{#world}
- **An Aadhaar number:** One person, one number, and one number belongs to one person: 1:1.
- **Followers:** You follow many people and many follow you: M:N, between Person and Person itself.
- **An order in a shop:** One customer has many orders, each order has exactly one customer. 1:N is by far the most common ratio.
- **PostgreSQL and MySQL:** They have no diamond. The next lessons turn each ratio into columns and keys.
:::

## What does many-to-one allow?

**Picture it:** you read “R is many-to-one from Booking to Passenger”, and four options tell you what must follow. Some of them speak of “at most”, some of “exactly”, some have the direction the wrong way
round. You check them with dots and lines.

:::machine{#fig-ratio spec="dbms-02-ratio" depth="quick"}
:::

:::note{#rule-ratio title="Rule: the word order gives the ratio" depth="quick"}
“R is **many-to-one from E1 to E2**” means: many of E1 may share one of E2, and each of E1 has **at most one** of E2.

With $m$ entities in E1 and $n$ in E2, the largest possible number of pairs is

$$\begin{aligned}\text{1:1} &\Rightarrow \min(m, n)\\ \text{N:1} &\Rightarrow m\\ \text{M:N} &\Rightarrow m \cdot n\end{aligned}$$

The ratio alone never says “at least”. A relationship without any pair satisfies all four.
:::

::::example{#ex-hostel-pairs level="medium" title="How full can it get?" depth="quick"}
`lives_in` is many-to-one from 30 students to 4 hostels. How many pairs can it have at most? How many if it were M:N, and how many if it were 1:1?

:::step{why="In N:1 each **student** has at most one line."}
N:1 allows $30 \cdot 1 = 30$ pairs.
:::

:::step{why="In M:N every student may be joined to every hostel."}
M:N allows $30 \cdot 4 = 120$ pairs.
:::

:::step{why="In 1:1 each hostel has at most one line too."}
1:1 allows $\min(30, 4) = 4$ pairs.
:::

:::answer
**30, 120 and 4.**
:::
::::

**Spot it:** “many-to-one from E1 to E2”, “associated with at most one”, “maximum number of pairs”.

:::trick{#trick-many-first title="The “many” side holds one line" depth="quick"}
In “many-to-one from E1 to E2” the first word belongs to E1. An entity on the **many** side has at most **one** partner. The other may have many.

- **Works when:** the ratio is given in words or as letters at the ends.
- **Fails when:** the diagram uses (min, max). There the pair (0,1) stands at the many side itself.
- **Example:** Orders and customers, N:1. Order 7 has one customer. A customer has many orders.
:::

::::example{#ex-read-diagram view="row" level="easy" title="Letters at the ends" adds="the letter counts the box it stands at" depth="quick"}
Customer has a 1 at its end, Order has an N. Which sentence is right: “one customer has many orders” or “one order has many customers”?

:::step{why="Start at Customer and read the letter on the **other** side: N."}
One customer can have many orders.
:::

:::step{why="Start at Order. The letter on the other side is 1."}
One order has at most one customer.
:::

:::answer
**One customer has many orders.** The ratio is 1:N from Customer to Order.
:::
::::

::::example{#ex-most view="row" level="medium" title="As many lines as possible" adds="the many side fixes the largest number" depth="quick"}
4 students and 2 hostels, N:1. Draw as many lines as you can. What happens if you change the ratio to 1:1?

:::step{why="Each student may hold one line."}
N:1 allows 4 lines.
:::

:::step{why="With 1:1 each hostel holds one line only."}
Then s2 to h1 is refused.
:::

:::answer
**4**, and at 1:1 only **2**.
:::

:::machine{#fig-x-most spec="dbms-02-ex-most" depth="quick"}
:::
::::

::::example{#ex-crowd view="row" level="gate" title="More teachers than rooms" adds="counting forces a shared partner" depth="quick"}
4 teachers, 3 rooms. Every teacher has exactly one room, and every room is used. What must be true about the rooms?

:::step{why="Each of the 4 teachers has a line, and there are 3 rooms."}
4 lines end at 3 rooms.
:::

:::step{why="One line for each room would make only 3 lines."}
Some room has two teachers.
:::

:::answer
**At least one room has two teachers.** The rule N:1 allows it, and the counting forces it.
:::

:::machine{#fig-x-crowd spec="dbms-02-ex-crowd" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-11" view="row" title="Many-to-one, both sides total" tests="trick-many-first" depth="quick"}
:::

:::practice{id="nx-dbms-02-02-q01" view="row" title="Pairs of a one-to-many relationship" depth="quick"}
:::
:::practice{id="nx-dbms-02-02-q02" view="row" title="What follows from counting?" depth="quick"}
:::

## Total or partial? (min, max)

**Picture it:** Zoya signs up today, and books a train next week. May the database hold Zoya in between?

If the line at Passenger is double, the answer is no: nobody can sign up without booking.
So a double line is a promise that you must be able to keep on every day.

:::machine{#fig-part spec="dbms-02-part" depth="quick"}
:::

:::note{#rule-minmax title="Rule: ratio and participation in one pair" depth="quick"}
Next to each box stands (min, max): how many lines **one** entity of this box has.

| Pair at E | Meaning | In Chen’s drawing |
|---|---|---|
| (0, 1) | none or one | single line at E, 1 on the other side |
| (1, 1) | exactly one | **double** line at E, 1 on the other side |
| (0, N) | any number | single line at E, N on the other side |
| (1, N) | at least one | **double** line at E, N on the other side |
:::

Now set the letters and lines yourself. The diagram is read back to you, in full sentences.

:::machine{#fig-own-lines spec="dbms-02-own-lines" depth="quick"}
:::

::::example{#ex-write-pairs level="medium" title="From sentences to pairs" depth="quick"}
“Each account belongs to one or more customers. A customer may have several accounts, or none yet.” Write the pairs and the ratio.

:::step{why="One account has at least 1 customer and no upper limit."}
Account has (1, N).
:::

:::step{why="One customer has 0 or more accounts."}
Customer has (0, N).
:::

:::step{why="Both upper limits are N."}
The ratio is M:N.
:::

:::answer
**Account (1, N), Customer (0, N)**, M:N. The double line is at Account.
:::
::::

**Spot it:** “must”, “every”, “at least one”, “exactly one”, a double line, or pairs such as (0, 1).

:::trick{#trick-at-most-at-least title="Split “exactly” into two questions" depth="quick"}
“At most” is the **ratio**. “At least” is the **participation**. “Exactly one” needs both: a 1 on the other side and a double line on this side.

- **Works when:** a statement about one entity has to be translated.
- **Fails when:** the statement is about the other box. “Every department has a teacher” puts the double line at **Department**, not at Teacher.
- **Example:** “Each car has one owner, each owner has a car.” Car (1,1), Owner (1,N).
:::

::::example{#ex-heads view="row" level="easy" title="Heads of departments" adds="one of the sides can be free in a 1:1" depth="quick"}
Every department has exactly one head, a teacher. A teacher heads at most one department. Write both pairs.

:::step{why="One department has at least 1 head and at most 1."}
Department has (1, 1).
:::

:::step{why="One teacher may head none, and at most 1."}
Teacher has (0, 1).
:::

:::answer
1:1, with a double line only at **Department**.
:::

:::machine{#fig-x-heads spec="dbms-02-ex-heads" depth="quick"}
:::
::::

::::example{#ex-day-one view="row" level="medium" title="A new department" adds="total participation can make a normal day illegal" depth="quick"}
Every department must have a teacher. Chemistry is founded before its first teacher is hired. What does the diagram say?

:::step{why="The line at Department is double."}
Every department needs at least one teacher: (1, N).
:::

:::step{why="Chemistry has 0 lines."}
The state of today is not allowed.
:::

:::answer
The rule is too strict for real life. If the day between is normal, the pair must be **(0, N)**.
:::

:::machine{#fig-x-day-one spec="dbms-02-ex-day-one" depth="quick"}
:::
::::

::::example{#ex-two-notations view="row" level="gate" title="Two diagrams, one meaning?" adds="(min, max) stands on the opposite side of the letter" depth="quick"}
Diagram 1 has the letters 1 at Dept and N at Emp, with a double line at Emp. Diagram 2 has (1, 1) at Emp and (0, N) at Dept. Do they say the same?

:::step{why="The letter at Dept is 1, and the line at Emp is double."}
Diagram 1: each employee has exactly one department.
:::

:::step{why="The pair at Emp is (1, 1)."}
Diagram 2: each employee has exactly one department.
:::

:::step{why="Diagram 1 has N and a single line, diagram 2 has (0, N)."}
In both, a department has any number of employees.
:::

:::answer
**Yes.** The 1 stands at Dept in one drawing and at Emp in the other.
:::
::::

:::practice{id="nx-dbms-02-02-q03" view="row" title="A double line in words" depth="quick"}
:::

## Where does the attribute belong?

**Picture it:** Asha has seat C1-12. “In which train?”, you ask. You see that the seat is not a fact about Asha alone, and not a fact about a train alone.

If you write it at one of the two boxes, sooner or later one value overwrites another.
Try all three places.

:::machine{#fig-attach spec="dbms-02-attach" depth="quick"}
:::

:::note{#rule-attach title="Rule: ask what one value is about" depth="quick"}
- A value for each **pair** belongs on the **diamond**. In M:N there is no other place.
- In N:1 each entity of the many side has only one pair. So the value may also stand at the **many side**.
- In 1:1 it may stand at either side.
:::

::::example{#ex-two-dates level="medium" title="Two dates in a library" depth="quick"}
“Members borrow books” is M:N. Where do `date of joining` (when somebody became a member) and `due date` (when a book must be back) belong?

:::step{why="There is one date for each member, whatever is borrowed."}
The date of joining is an oval at **Member**.
:::

:::step{why="Ask “whose, and for which book?”: it needs both."}
The due date hangs on the diamond.
:::

:::answer
`due date` hangs on the diamond **borrows**.
:::
::::

**Spot it:** “this information should appear as an attribute of …”, a relationship with rent, marks, hours or a date.

:::trick{#trick-ask-of-which title="Ask “of which?”" depth="quick"}
Say the value to a friend. If one name makes it clear, it belongs to that box. If the friend asks “with whom?” or “in what?”, it belongs to the diamond.

- **Works when:** the relationship is M:N.
- **Fails when:** it is N:1. “Meera works here since 2015” is clear without the department, because there is only one.
- **Example:** “20 hours a week.” Of Ravi? On which project? So on `works_on`.
:::

::::example{#ex-since view="row" level="easy" title="Since when?" adds="in N:1 the many side is a good place too" depth="quick"}
Each teacher works in one department, since a certain year. Is `since` lost if you store it with the teacher? With the department?

:::step{why="One teacher has one department, so one year."}
At Teacher nothing is lost.
:::

:::step{why="CS has two teachers and only one place."}
At Department 2019 overwrites 2015.
:::

:::answer
**Teacher or the diamond**, but not Department.
:::

:::machine{#fig-x-since spec="dbms-02-ex-since" depth="quick"}
:::
::::

::::example{#ex-move view="row" level="medium" title="The ratio changes" adds="a new ratio can push an attribute off its box" depth="quick"}
`since` was stored with the teacher. Next year teachers may work in several departments. What must change?

:::step{why="A teacher can now have two departments, with two years."}
The ratio becomes M:N.
:::

:::step{why="One year would overwrite the other."}
One place at Teacher is not enough.
:::

:::answer
`since` has to move to the **diamond**. Drawn there from the start, nothing would have changed.
:::
::::

::::example{#ex-again view="row" level="gate" title="The same guest comes back" adds="a pair can stand in a relationship only once" depth="quick"}
Zoya stays in room 12 in May and again in June, with a different rent. Does an attribute `rent` on the M:N relationship `lodging` hold both?

:::step{why="A relationship is a **set** of pairs."}
(Zoya, 12) is in it once.
:::

:::step{why="A pair has one place for the rent."}
The second stay finds it taken.
:::

:::answer
**No.** Make `Stay` an entity set with its own number, or let the day be part of what is connected.
:::

:::machine{#fig-x-again spec="dbms-02-ex-again" depth="quick"}
:::
::::

:::pyq{id="it-2005-cs-21" view="row" title="Rent of a hotel room" tests="trick-ask-of-which" depth="quick"}
:::

:::practice{id="nx-dbms-02-02-q04" view="row" title="Hours on a project" depth="quick"}
:::

## Degree: three at once or three pairs?

**Picture it:** a sentence has three nouns: “Meera teaches Databases from the red book”. A diamond with three lines looks strange, so you want to draw three normal ones: teacher and course, course and book, teacher and book.

Does this say the
same? Cut the facts into pairs, and put them together again.

:::machine{#fig-ternary spec="dbms-02-ternary" depth="quick"}
:::

:::note{#rule-degree title="Rule: when three lines are needed" depth="quick"}
- One fact that names three things needs **one** diamond with three lines, a **ternary** relationship.
- Three binary relationships hold **less**: all three pairs may be there, although nobody stated the triple.
- The other direction always works: the pairs can be read off the triples.
:::

::::example{#ex-prescriptions level="medium" title="A doctor, a patient, a medicine" depth="quick"}
Facts: Dr. Rao gives Asha pills. Dr. Rao gives Omar drops. Dr. Sen gives Asha drops. If only the three lists of pairs are kept, which false fact appears?

:::step{why="Leave the medicine out of each fact."}
Doctor and patient: Rao–Asha, Rao–Omar, Sen–Asha
:::

:::step{why="Do the same for the other two pairs."}
Patient and medicine: Asha–pills, Omar–drops, Asha–drops. Doctor and medicine: Rao–pills, Rao–drops, Sen–drops
:::

:::step{why="Rao–Asha, Asha–drops and Rao–drops are all there."}
(Rao, Asha, drops) seems true, but it is not a fact.
:::

:::answer
“**Dr. Rao gives Asha drops**.” Nobody said that.
:::
::::

**Spot it:** “ternary relationship”, “relationship of degree three”, a sentence with three nouns and one verb.

:::trick{#trick-find-the-ghost title="Look for the ghost fact" depth="quick"}
Take two facts that share one thing. Mix them into a new triple, and look for its last pair in a third fact. If yes, the pairs are not enough.

- **Works when:** some example facts are given, or you may invent them.
- **Fails when:** the facts happen to survive. One lucky example is no rule.
- **Example:** (a, b, x), (a, c, y), (d, b, y): the ghost is (a, b, y).
:::

::::example{#ex-slot view="row" level="easy" title="A free slot that is not free" adds="false facts appear in timetables too" depth="quick"}
Arun is in R1 at 9 and in R2 at 10. Leela is in R1 at 10. What do the three lists of pairs say about Arun, R1 and 10?

:::step{why="Arun–R1 comes from 9, Arun–10 from R2, and R1–10 from Leela."}
All three pairs of (Arun, R1, 10) are there.
:::

:::answer
They say that **Arun is in R1 at 10**, which is false.
:::

:::machine{#fig-x-slot spec="dbms-02-ex-slot" depth="quick"}
:::
::::

::::example{#ex-shops view="row" level="medium" title="Four deliveries" adds="sometimes the ghost is a real fact" depth="quick"}
S1 brings nuts to X, bolts to Y and nuts to Y. S2 brings nuts to Y. Are any false facts made by the pairs?

:::step{why="It stands in the list."}
S1, nut, Y is one of the facts, so no ghost.
:::

:::step{why="The pair S2–X is missing."}
S2, nut, X does not come out either.
:::

:::answer
**No false fact today.** Take away the delivery (S1, nut, Y), and it comes back as a ghost.
:::

:::machine{#fig-x-shops spec="dbms-02-ex-shops" depth="quick"}
:::
::::

::::example{#ex-degree-and-ratio view="row" level="gate" title="One book for each class" adds="a ternary relationship has ratios too" depth="quick"}
In (teacher, course, book) the rule is: a teacher uses **one** book for a course, but another teacher may use another book. Where does the 1 stand, and how many triples are possible with 3 teachers, 4 courses, 5 books?

:::step{why="Fix the other two, teacher and course: there is at most one book."}
The **1** stands at Book.
:::

:::step{why="Each pair (teacher, course) has at most one triple."}
At most $3 \cdot 4 = 12$ triples
:::

:::answer
The 1 stands at **Book**, and there are at most **12** triples. The key is {teacher, course}.
:::
::::

:::practice{id="nx-dbms-02-02-q05" view="row" title="What do the pairs say?" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- Ratio: **at most** how many. Participation: **at least** one or not. A double line means total.
- Letters and arrows are read across. (min, max) stands at the box it counts.
- N:1 from E1 to E2: an E1 has at most one partner. At most $m$ pairs.
- A value for a pair belongs on the diamond. In N:1 the many side is possible too.
- Three things in one fact: one ternary diamond. Three pairs can invent facts.
:::

Next: some things cannot be told apart by their own attributes. Room 101 is one of them: in which hostel?
