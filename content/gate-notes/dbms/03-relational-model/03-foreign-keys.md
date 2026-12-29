---
id: foreign-keys
subject: dbms
chapter: relational-model
title: "Foreign keys and integrity"
order: 3
prerequisites: []
pyq_topics: [db/er, db/ra, db/sql]
est_minutes: 34
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch03_lessons.py, ch03_tricks.py and ch03_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch03_tricks.py."
  - "Foreign keys after E. F. Codd, A Relational Model of Data for Large Shared Data Banks, 1970 (https://web.eecs.umich.edu/~michjc/eecs584/Papers/codd_1970.pdf)."
  - "What an empty column does after the PostgreSQL documentation, Constraints (https://www.postgresql.org/docs/current/ddl-constraints.html)."
updated: "2026-12-29"
---

A booking says that its passenger has the number 9. You look for 9 in the table of passengers, and there is none. Is it a typing mistake?

Was the passenger deleted? Nobody knows any more. A number that points at nothing is worse than an empty field, because it looks like a fact.

:::why{#why}
- **The problem:** One table refers to rows of another by their key. Either side can change alone.
- **The obvious way:** Every program checks before it writes.
- **Where it hurts:** One program forgets it once, and the wrong value stays for years.
- **The idea:** Tell the DBMS **once** which column points where. It checks each change, from every program, and refuses the bad ones.
:::

:::terms{#terms}
- **Foreign key:** Attributes whose values must be a key value in another relation, or in the same one.
- **Referencing relation:** The one that holds the foreign key: booking.
- **Referenced relation:** The one that is pointed at: passenger.
- **Referential integrity:** No foreign key value points at nothing.
- **Entity integrity:** No attribute of a primary key is NULL.
- **Dangling reference:** A value that has no row to meet.
:::

## Arrows between tables

In the last chapter, a diamond with a “one” side became a column with the key of its partner. That column is a foreign key. A **schema diagram** draws it as an arrow.

:::machine{#fig-map spec="dbms-03-map" depth="quick"}
:::

- The arrow starts at the **foreign key** and ends at the **key**: from the many to the one.
- The two columns may have different names: `return_no` points at `train_no`.
- It must point at a candidate key. Mostly it is the primary key.

## Three rules that the DBMS keeps

Write a row, a change or a delete of your own. Watch which constraint stops it, by the name that PostgreSQL gives it.

:::machine{#fig-tester spec="dbms-03-tester" depth="quick"}
:::

1. **Key rule:** a key value is there at most once.
2. **Entity integrity:** a primary key is never NULL. A row without a name cannot be pointed at.
3. **Referential integrity:** a foreign key value meets a row, **or is NULL**. NULL points nowhere, so it cannot point wrong.

:::note{#note-not-null title="When NULL is not wanted" depth="quick"}
Total participation, the double line, says that every booking has a passenger. Then `pid` is declared NOT NULL as well. This is an extra rule, not part of the foreign key.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Two rooms with threads. Each thread is tied to a booking and must be tied to a seat that is there. You may leave a booking without a thread. You may not leave a thread hanging in the air.
:::

:::world{#world}
- **Order of loading:** Passengers are loaded before bookings, or every booking is refused.
- **Big web systems** sometimes switch foreign keys off to write faster. Then they need programs that look for dangling rows at night.
- **Deleted accounts:** “Unknown user” under an old comment is a foreign key that became NULL.
:::

## Which operation can break it?

**Picture it:** a question lists four operations: insert and delete, on both relations. Which of them can leave a thread in the air?

Do not learn the answer by heart. Ask one thing for each operation: does it make a **new thread**, or does it take away something that threads are **tied to**?

:::machine{#fig-four spec="dbms-03-four" depth="quick"}
:::

:::note{#rule-operations title="Rule: what can break a foreign key" depth="quick"}
| | referencing (booking) | referenced (passenger) |
|---|---|---|
| insert | **can**: the value may not be there | never |
| delete | never | **can**: rows may still point at it |
| update | **can**, if the foreign key changes | **can**, if the key changes |
:::

::::example{#ex-payment-ops level="medium" title="Four changes around a payment" depth="quick"}
payment.pnr is a foreign key to booking. Say for each change whether it can break the constraint: a new booking, a new payment, deleting a payment, deleting a booking.

:::step{why="Nothing points at it yet."}
A new booking is safe.
:::

:::step{why="Its pnr may not exist."}
A new payment can break the constraint.
:::

:::step{why="It only takes a thread away."}
Deleting a payment is safe.
:::

:::step{why="A payment may still point at it."}
Deleting a booking can break the constraint.
:::

:::answer
**A new payment, and deleting a booking.**
:::
::::

**Spot it:** “can cause its violation”, “will fail”, “insert into R”, “set … = Null”.

:::trick{#trick-new-thread-lost-post title="New thread or lost post" depth="quick"}
Only two things are dangerous: a **new thread** (insert or change in the referencing relation) and a **lost post** (delete or key change in the referenced one).

- **Works when:** one foreign key joins two relations.
- **Fails when:** the foreign key points at its **own** relation. Then insert and delete on this one relation can both break it.
- **Example:** R points at S. Insert into S: no thread, no post lost. Safe.
:::

::::example{#ex-shelf view="row" level="easy" title="A book and its shelf" adds="NULL is a legal value" depth="quick"}
book.sno points at shelf. S1 and S2 exist, and no book stands on S2. Which are allowed: book 4 on S7, book 4 on no shelf, removing S2?

:::step{why="There is no shelf S7."}
Book 4 on S7 is refused.
:::

:::step{why="NULL points nowhere."}
Book 4 on no shelf is allowed.
:::

:::step{why="No book points at it."}
Removing S2 is allowed.
:::

:::answer
**The last two.**
:::

:::machine{#fig-x-shelf spec="dbms-03-ex-shelf" depth="quick"}
:::
::::

::::example{#ex-rekey view="row" level="medium" title="Four updates" adds="an unused key may change" depth="quick"}
Books 1 and 2 are on S1, book 3 is on no shelf. Which succeed: book 1 to S2, book 1 to S9, shelf S2 becomes S9, shelf S1 becomes S9?

:::step{why="S2 is there, S9 is not."}
Book 1 may go to S2, but not to S9.
:::

:::step{why="Nobody points at S2."}
S2 may become S9.
:::

:::step{why="Two books point at S1, and no action is declared."}
S1 may not become S9.
:::

:::answer
**Book 1 to S2, and S2 becomes S9.**
:::

:::machine{#fig-x-rekey spec="dbms-03-ex-rekey" depth="quick"}
:::
::::

::::example{#ex-load-order view="row" level="gate" title="In which order?" adds="posts before threads" depth="quick"}
enrolled points at student and at course. student points at department. course points at teacher, and teacher at department. In how many orders can the five empty tables be filled, one whole table after another?

:::step{why="It has no foreign key."}
department is filled first.
:::

:::step{why="course points at teacher."}
teacher is filled before course.
:::

:::step{why="It needs student and course."}
enrolled is filled last.
:::

:::step{why="student needs only department: before teacher, between the two, or after course."}
student has 3 places.
:::

:::answer
**3 orders.** To empty the tables, go backwards.
:::
::::

:::pyq{id="it-2004-it-78" view="row" title="NULL on both ends" tests="rule-operations" depth="quick"}
:::
:::pyq{id="cse-1997-a-50" view="row" title="Insert and delete on both" tests="trick-new-thread-lost-post" depth="quick"}
:::

:::practice{id="nx-dbms-03-03-q01" view="row" title="Orders and customers" depth="quick"}
:::
:::practice{id="nx-dbms-03-03-q02" view="row" title="Two NULLs" depth="quick"}
:::

## True for every legal state

**Picture it:** now the question comes with projections and a minus sign, and four options look alike. Forget the symbols for a moment.

All values of the foreign key are written on one sheet of paper, all key values on another. Which sheet can have something that the other has not?

:::machine{#fig-inside spec="dbms-03-inside" depth="quick"}
:::

:::note{#rule-subset title="Rule: referential integrity as sets" depth="quick"}
B of $r_1$ is a foreign key to C of $r_2$. Without NULLs:

$$\Pi_B(r_1) \subseteq \Pi_C(r_2) \quad\Longleftrightarrow\quad \Pi_B(r_1) - \Pi_C(r_2) = \emptyset$$

- $\Pi_B(r_1)$ is: all values of column B, each once.
- The other way round nothing is promised: $\Pi_C(r_2) - \Pi_B(r_1)$ holds the keys that nobody uses.
:::

::::example{#ex-how-many-values level="medium" title="Count the possible values" depth="quick"}
r1 has 8 tuples and a foreign key B to C of r2, which has 5 tuples. There is no NULL. How many different values can B have at least and at most?

:::step{why="r1 is not empty, and B has no NULL."}
B has at least 1 value.
:::

:::step{why="All values lie among 5 keys."}
B has at most 5 values.
:::

:::answer
**From 1 to 5.** With 3 tuples in r1 it would be at most 3.
:::
::::

**Spot it:** “always true”, “necessarily produce an empty relation”, $\Pi$ and a minus sign.

:::trick{#trick-user-minus-owner title="Pointer minus target is empty" depth="quick"}
Write the side that **points** first. Pointer minus target = nothing.

- **Works when:** there are no NULLs in the foreign key, or NULL is left out.
- **Fails when:** the pointing column holds a NULL. As a set of values {S1, NULL} minus {S1, S2} leaves NULL.
- **Example:** loans minus copies is empty. Copies minus loans are the books on the shelf.
:::

::::example{#ex-with-null view="row" level="easy" title="An empty foreign key" adds="NULL is not a value that dangles" depth="quick"}
book.sno has S1, S1, NULL, and shelf has S1 and S2. Is the state legal? Which shelves are used by no book?

:::step{why="Both values S1 meet a shelf, and NULL points nowhere."}
The state is legal.
:::

:::step{why="Take the used shelves away from all shelves."}
{S1, S2} − {S1} = {S2}
:::

:::answer
**Legal, and S2 is unused.**
:::

:::machine{#fig-x-with-null spec="dbms-03-ex-with-null" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="Two foreign keys in a row" adds="being a subset passes on" depth="quick"}
A.x is a foreign key to B.x, and B.x is a foreign key to C.x. No NULLs. Is $\Pi_x(A) - \Pi_x(C)$ always empty?

:::step{why="A.x is a foreign key to B.x."}
$\Pi_x(A) \subseteq \Pi_x(B)$
:::

:::step{why="B.x is a foreign key to C.x."}
$\Pi_x(B) \subseteq \Pi_x(C)$
:::

:::answer
**Yes.** $\Pi_x(A) \subseteq \Pi_x(C)$, although A has no foreign key to C.
:::

:::machine{#fig-x-chain spec="dbms-03-ex-chain" depth="quick"}
:::
::::

::::example{#ex-join-size view="row" level="gate" title="How many rows after matching?" adds="each pointer meets exactly one row" depth="quick"}
r1 has 100 tuples and the foreign key B, without NULL, to the primary key C of r2, which has 20 tuples. Each tuple of r1 is put beside every tuple of r2 with C = B. How many rows come out?

:::step{why="B is a foreign key without NULL."}
A tuple of r1 finds at least one partner.
:::

:::step{why="C is a key."}
It finds at most one partner.
:::

:::answer
Exactly **100.** The 20 does not matter. This is the size of a join along a foreign key.
:::
::::

:::pyq{id="cse-2012-cs-43" view="row" title="Which difference is empty?" tests="trick-user-minus-owner" depth="quick"}
:::
:::pyq{id="cse-2004-cs-13" view="row" title="The same idea with joins" tests="rule-subset" depth="quick"}
:::

:::practice{id="nx-dbms-03-03-q03" view="row" title="Two pointers, one target" depth="quick"}
:::

## How many, and to whom?

**Picture it:** two short sentences about foreign keys, both with words like “at most” or “cannot”. Such sentences are not proved, they are attacked: one table that does it, and the sentence is dead. The trains have all the rows you need for this.

:::machine{#fig-self spec="dbms-03-self" depth="quick"}
:::

:::note{#rule-freedom title="Rule: what a foreign key may do" depth="quick"}
- A relation can have **many** foreign keys, also several to the same relation.
- It can point at its **own** relation.
- It can be part of the primary key, and it can have several attributes.
- It has the same attributes and domains as the key it points at, but its names may differ.
:::

::::example{#ex-count-keys level="medium" title="Count the foreign keys" depth="quick"}
flight(fno, from_city, to_city, plane_id, next_fno). Cities, planes and flights have tables. How many foreign keys does flight have, and to how many relations?

:::step{why="from_city and to_city are cities."}
2 foreign keys to city
:::

:::step{why="plane_id names a plane."}
1 foreign key to plane
:::

:::step{why="next_fno names another flight."}
1 foreign key to flight itself
:::

:::answer
**4 foreign keys to 3 relations**, one of them flight.
:::
::::

**Spot it:** “at most one foreign key”, “cannot refer to”, “statements S1 and S2”.

:::trick{#trick-kill-with-train title="Kill it with one table" depth="quick"}
Test each claim on `train(train_no, from_code, to_code, return_no)`: it has three foreign keys, two to station and one to itself, and train 29311 has no return train.

- **Works when:** the sentence says “at most one”, “never”, “cannot” or “must”.
- **Fails when:** the claim is about the **primary** key. A relation has only one of those.
- **Example:** “a foreign key must be NOT NULL”: the return_no of 29311 is NULL. Dead.
:::

::::example{#ex-match view="row" level="easy" title="Two arrows to one table" adds="names may differ" depth="quick"}
match(mno, home, guest) stores two teams of the table team(tid, city). How many foreign keys are there?

:::step{why="It must be a team that exists."}
home points at tid: 1.
:::

:::step{why="So must the guests."}
guest points at tid: 2.
:::

:::answer
**2**, both to `team`. Neither column is called `tid`.
:::

:::machine{#fig-x-match spec="dbms-03-ex-match" depth="quick"}
:::
::::

::::example{#ex-first-boss view="row" level="medium" title="The very first employee" adds="a self reference needs a start" depth="quick"}
emp(eno, boss) with boss a foreign key to eno. The table is empty. Which single row can be inserted first: (1, 2), (1, 1), (1, NULL)?

:::step{why="There is no employee 2."}
(1, 2) is refused.
:::

:::step{why="Employee 1 is there once this row is in."}
(1, 1) is allowed.
:::

:::step{why="NULL points nowhere."}
(1, NULL) is allowed.
:::

:::answer
**(1, 1) and (1, NULL).** The check is made after the row is in.
:::
::::

::::example{#ex-room-pair view="row" level="gate" title="A foreign key of two attributes" adds="both values must be in one row" depth="quick"}
The key of room is (hostel, room). It holds (Ganga, 101) and (Yamuna, 101). May a student have (Yamuna, 101), and may one have (Ganga, 102)?

:::step{why="Both values stand in one row of room."}
(Yamuna, 101) is allowed.
:::

:::step{why="No single row holds both values."}
(Ganga, 102) is refused.
:::

:::answer
**Only the first.** Two separate foreign keys, one for each column, would not be the same rule.
:::

:::machine{#fig-x-room-pair spec="dbms-03-ex-room-pair" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-6" view="row" title="Two statements about foreign keys" tests="trick-kill-with-train" depth="quick"}
:::

:::practice{id="nx-dbms-03-03-q04" view="row" title="What may a foreign key do?" depth="quick"}
:::
:::practice{id="nx-dbms-03-03-q05" view="row" title="Read the foreign keys from a diagram" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- A foreign key value meets a key value, or it is NULL. A primary key is never NULL.
- Dangerous: insert or update in the referencing relation, delete or key change in the referenced one.
- $\Pi_B(r_1) - \Pi_C(r_2) = \emptyset$: pointer minus target. The other difference can be anything.
- Many foreign keys, several to one relation, or to its own relation: all allowed.
- Along a foreign key without NULL, each tuple finds exactly one partner.
:::

Next: a delete that breaks a foreign key is refused. Must it be? Or can the pointing rows go along?
