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
  - "The integrity rules checked against Codd, Extending the Database Relational Model to Capture More Meaning (1979), Silberschatz, Korth and Sudarshan, Database System Concepts (foreign keys, referential integrity), and the PostgreSQL documentation (constraints, foreign keys, MATCH SIMPLE)."
updated: "2026-12-26"
---

The student list says that Vik is in the department LAW. You look for LAW in the table of departments, and there is none. Is it a typing mistake?

Was the department closed? Nobody knows any more. A number that points at nothing is worse than an empty field, because it looks like a fact.

:::why{#why}
- **The problem:** One table refers to rows of another by their key. Either side can change alone.
- **The obvious way:** Every program checks before it writes.
- **Where it hurts:** One program forgets it once, and the wrong value stays for years.
- **The idea:** Tell the DBMS **once** which column points where. It checks each change, from every program, and refuses the bad ones.
:::

:::terms{#terms}
- **Foreign key:** Attributes whose values must be a key value in another relation, or in the same one.
- **Referencing relation:** The one that holds the foreign key: student.
- **Referenced relation:** The one that is pointed at: department.
- **Referential integrity:** No foreign key value points at nothing.
- **Entity integrity:** No attribute of a primary key is NULL.
- **Dangling reference:** A value that has no row to meet.
:::

## Arrows between tables

In the last chapter, a diamond with a “one” side became a column with the key of its partner. That column is a foreign key. A **schema diagram** draws it as an arrow.

:::machine{#fig-map spec="dbms-03-map" depth="quick"}
:::

- The arrow starts at the **foreign key** and ends at the **key**: from the many to the one.
- The two columns may have different names: `head_id` points at `teacher_id`.
- It must point at a candidate key. Mostly it is the primary key.

## Three rules that the DBMS keeps

Break each of them once, and read why the change is refused.

:::machine{#fig-null-key spec="dbms-03-null-key" depth="quick"}
:::

1. **Key rule:** a key value is there at most once.
2. **Entity integrity:** a primary key is never NULL. A row without a name cannot be pointed at.
3. **Referential integrity:** a foreign key value meets a row, **or is NULL**. NULL points nowhere, so it cannot point wrong.

:::note{#note-not-null title="When NULL is not wanted" depth="quick"}
Total participation, the double line, says that every student has a department. Then the column is declared “not NULL” as well. This is an extra rule, not part of the foreign key.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Two rooms with threads. Each thread is tied to a student and must be tied to a department that is there. You may leave a student without a thread. You may not leave a thread hanging in the air.
:::

:::world{#world}
- **Order of loading:** Departments are loaded before students, or every student row is refused.
- **Big web systems** sometimes switch foreign keys off to write faster. Then they need programs that look for dangling rows at night.
- **Deleted accounts:** “Unknown user” under an old comment is a foreign key that became NULL.
:::

## Which operation can break it?

**Picture it:** a question lists four operations: insert and delete, on both relations. Which of them can leave a thread in the air?

Do not learn the answer by heart. Ask one thing for each operation: does it make a **new thread**, or does it take away something that threads are **tied to**?

:::machine{#fig-four spec="dbms-03-four" depth="quick"}
:::

:::note{#rule-operations title="Rule: what can break a foreign key" depth="quick"}
| | referencing (student) | referenced (department) |
|---|---|---|
| insert | **can**: the value may not be there | never |
| delete | never | **can**: rows may still point at it |
| update | **can**, if the foreign key changes | **can**, if the key changes |
:::

::::example{#ex-library-ops level="medium" title="Four changes in a library" depth="quick"}
loan.copy_no is a foreign key to copy. Say for each change whether it can break the constraint: a new copy, a new loan, deleting a loan, deleting a copy.

:::step{why="New copy: nothing points at it yet."}
safe
:::

:::step{why="New loan: its copy_no may not exist."}
can break
:::

:::step{why="Deleting a loan takes a thread away."}
safe
:::

:::step{why="Deleting a copy: a loan may point at it."}
can break
:::

:::answer
**New loan and deleting a copy.**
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

:::step{why="S7 is not there."}
refused
:::

:::step{why="NULL points nowhere."}
allowed
:::

:::step{why="Nobody points at S2."}
allowed
:::

:::answer
**The last two.**
:::

:::machine{#fig-x-shelf spec="dbms-03-ex-shelf" depth="quick"}
:::
::::

::::example{#ex-rekey view="row" level="medium" title="Four updates" adds="an unused key may change" depth="quick"}
Books 1 and 2 are on S1, book 3 is on no shelf. Which succeed: book 1 to S2, book 1 to S9, shelf S2 becomes S9, shelf S1 becomes S9?

:::step{why="The new value S2 is there, S9 is not."}
yes, no
:::

:::step{why="Nobody points at S2, so its key may change."}
yes
:::

:::step{why="Two books point at S1."}
no, if nothing else is declared
:::

:::answer
**Book 1 to S2, and S2 becomes S9.**
:::

:::machine{#fig-x-rekey spec="dbms-03-ex-rekey" depth="quick"}
:::
::::

::::example{#ex-load-order view="row" level="gate" title="In which order?" adds="posts before threads" depth="quick"}
enrolled points at student and at course. student points at department. course points at teacher, and teacher at department. In how many orders can the five empty tables be filled, one whole table after another?

:::step{why="department has no foreign key."}
first
:::

:::step{why="student needs only department; teacher before course"}
student is free among them
:::

:::step{why="enrolled needs student and course."}
last
:::

:::step{why="Between them: teacher, course in this order, and student in any of 3 places"}
3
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

:::step{why="r1 is not empty and has no NULL."}
at least 1
:::

:::step{why="All values lie among 5 keys."}
at most 5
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

:::step{why="Every value that is there meets a shelf."}
legal
:::

:::step{why="{S1, S2} without {S1}"}
{S2}
:::

:::answer
**Legal, and S2 is unused.**
:::

:::machine{#fig-x-with-null spec="dbms-03-ex-with-null" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="Two foreign keys in a row" adds="being a subset passes on" depth="quick"}
A.x is a foreign key to B.x, and B.x is a foreign key to C.x. No NULLs. Is $\Pi_x(A) - \Pi_x(C)$ always empty?

:::step{why="Values of A lie in B."}
$\Pi_x(A) \subseteq \Pi_x(B)$
:::

:::step{why="Values of B lie in C."}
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

:::step{why="A tuple of r1 finds at least one partner."}
the foreign key
:::

:::step{why="It finds at most one."}
C is a key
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

**Picture it:** two short sentences about foreign keys, both with words like “at most” or “cannot”. Such sentences are not proved, they are attacked: one table that does it, and the sentence is dead. Our own college has all the tables you need for this.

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

:::step{why="from_city and to_city"}
2, to city
:::

:::step{why="plane_id"}
1, to plane
:::

:::step{why="next_fno"}
1, to flight itself
:::

:::answer
**4 foreign keys to 3 relations**, one of them flight.
:::
::::

**Spot it:** “at most one foreign key”, “cannot refer to”, “statements S1 and S2”.

:::trick{#trick-kill-with-college title="Kill it with one table" depth="quick"}
Test each claim on `teacher(teacher_id, dept_id, head_id)`: it has two foreign keys, one to itself, and Meera’s head is NULL.

- **Works when:** the sentence says “at most one”, “never”, “cannot” or “must”.
- **Fails when:** the claim is about the **primary** key. A relation has only one of those.
- **Example:** “a foreign key must be NOT NULL”: Meera’s head_id is NULL. Dead.
:::

::::example{#ex-match view="row" level="easy" title="Two arrows to one table" adds="names may differ" depth="quick"}
match(mno, home, guest) stores two teams of the table team(tid, city). How many foreign keys are there?

:::step{why="home points at tid."}
1
:::

:::step{why="guest points at tid."}
1
:::

:::answer
**2**, both to `team`. Neither column is called `tid`.
:::

:::machine{#fig-x-match spec="dbms-03-ex-match" depth="quick"}
:::
::::

::::example{#ex-first-boss view="row" level="medium" title="The very first employee" adds="a self reference needs a start" depth="quick"}
emp(eno, boss) with boss a foreign key to eno. The table is empty. Which single row can be inserted first: (1, 2), (1, 1), (1, NULL)?

:::step{why="2 is not there."}
refused
:::

:::step{why="1 is there once this row is in."}
allowed
:::

:::step{why="NULL"}
allowed
:::

:::answer
**(1, 1) and (1, NULL).** The check is made after the row is in.
:::
::::

::::example{#ex-room-pair view="row" level="gate" title="A foreign key of two attributes" adds="both values must be in one row" depth="quick"}
The key of room is (hostel, room). It holds (Ganga, 101) and (Yamuna, 101). May a student have (Yamuna, 101), and may one have (Ganga, 102)?

:::step{why="(Yamuna, 101) is one row."}
allowed
:::

:::step{why="No single row holds (Ganga, 102)."}
refused
:::

:::answer
**Only the first.** Two separate foreign keys, one for each column, would not be the same rule.
:::

:::machine{#fig-x-room-pair spec="dbms-03-ex-room-pair" depth="quick"}
:::
::::

:::pyq{id="cse-2021-2-cs-6" view="row" title="Two statements about foreign keys" tests="trick-kill-with-college" depth="quick"}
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
