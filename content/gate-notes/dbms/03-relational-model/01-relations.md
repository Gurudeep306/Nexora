---
id: relations
subject: dbms
chapter: relational-model
title: "Relations, rows and NULL"
order: 1
prerequisites: []
pyq_topics: [db/ra]
est_minutes: 28
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every statement with a number, every example and every trick is worked out by _checks/dbms/ch03_lessons.py, ch03_tricks.py and ch03_practice.py."
  - "GATE past questions with their official or proved keys, checked by _checks/dbms/ch03_tricks.py."
  - "The definitions of relation, tuple, attribute, domain, degree and cardinality checked against Codd, A Relational Model of Data for Large Shared Data Banks (1970), and Silberschatz, Korth and Sudarshan, Database System Concepts (relational model; null values)."
updated: "2026-12-26"
---

Print the student list. Now cut it into strips, one for each student, and drop them on the floor. You pick them up in any order and glue them again.

Is it still the same list? If you say yes, you have understood the relational model: it cares about what is there, not where.

:::why{#why}
- **The problem:** In old systems a program had to know the place of a row: “the third record in file 7”.
- **The obvious way:** Give each row a fixed place, and let programs count.
- **Where it hurts:** One new row, and every place after it is wrong. The program must change with the data.
- **The idea:** Treat a table as a mathematical **set** of rows. A set has no order and no copies, so you can only ask for rows by their **values**.
:::

:::terms{#terms}
- **Relation:** A table seen as a set of rows.
- **Tuple:** One row: one value for each attribute.
- **Attribute:** One named column.
- **Domain:** The set of values that an attribute may take.
- **Schema:** The name with its attributes: student(roll, name, dept_id, year).
- **Instance (state):** The rows that are there at one moment.
:::

## The same table in new words

From here on the exact words are used. You know the things already; only the names are new.

:::machine{#fig-words spec="dbms-03-words" depth="quick"}
:::

- GATE and most books say relation, tuple and attribute. SQL says table, row and column.
- A value in a cell is **atomic**: one value, not a list. This is why a double oval needed its own table.
- The heading is fixed for years. The rows change every minute.

## Why a set?

Edgar Codd had this idea in 1970. A set gives three promises at once. Watch them, one by one.

:::machine{#fig-shake spec="dbms-03-shake" depth="quick"}
:::

1. **Rows have no order.** “The first student” means nothing. “The student with roll 1” does.
2. **Columns have no order**, because each value is found by the name of its column.
3. **No row is there twice.** Saying a fact again adds no fact.

:::note{#note-tables-in-sql title="A real table can hold copies" depth="quick"}
SQL keeps copies in the results of queries, and even in a table without a key. Such a collection is called a **bag**. The lessons on SQL show how to remove copies. In relational algebra and in definitions, a relation is a set.
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A guest list, not a queue. A guest list has names on it, each once, and nobody is “third”.
:::

:::world{#world}
- **Spreadsheets are not relations:** They have an order, copies and merged cells. Loading one into a database starts with cleaning these up.
- **Databases move rows freely:** After a delete, a new row may take the empty place. Two runs of the same question may list the rows in another order.
- **Phones in one cell:** “98450, 98451” in one field is the most common break of the rule of atomic values.
:::

## Degree, cardinality, domain

**Picture it:** an exam question gives four numbers that one can count in a table: its columns, its rows, its cells, its kinds of values.

Two of them have a name that you must know. The other two stand there to catch you. So first separate what belongs to the heading from what belongs to the rows.

:::machine{#fig-schema-or-state spec="dbms-03-schema-or-state" depth="quick"}
:::

:::note{#rule-sizes title="Rule: two sizes and two limits" depth="quick"}
- **Degree** (arity): the number of **attributes**. It belongs to the schema.
- **Cardinality:** the number of **tuples**. It belongs to the instance.
- A relation is a subset of the product of its domains, so with domains of sizes $d_1, \dots, d_n$

$$\text{cardinality} \le d_1 \cdot d_2 \cdots d_n, \qquad \text{number of instances} = 2^{\,d_1 \cdots d_n}$$
:::

::::example{#ex-small-world level="medium" title="How many rows are possible?" depth="quick"}
seat(row, side) with row from 1 to 5 and side left or right. What is the degree, how many tuples can an instance have at most, and how many different instances exist?

:::step{why="The attributes are row and side."}
The degree is 2.
:::

:::step{why="Each row can stand with each side."}
There are at most $5 \cdot 2 = 10$ tuples.
:::

:::step{why="Every one of the 10 tuples is in or out."}
There are $2^{10}$ instances.
:::

:::answer
**Degree 2, at most 10 tuples, 1024 instances.** The empty relation is one of them.
:::
::::

**Spot it:** “degree”, “arity”, “cardinality”, “number of tuples”, “set of values an attribute may take”.

:::trick{#trick-degree-heading title="Cover the rows" depth="quick"}
Cover all rows with your hand. What you can still count belongs to the schema: the **degree**. What is gone was the **cardinality**.

- **Works when:** the question asks for the name of a size.
- **Fails when:** the word cardinality is used for a **relationship** in an ER diagram. There it means the ratio, such as 1:N.
- **Example:** a new, empty table with 6 columns has degree 6 and cardinality 0.
:::

::::example{#ex-count view="row" level="easy" title="Read both sizes" adds="cells are not a size with a name" depth="quick"}
enrolled(roll, course_id, marks) has four rows, and one mark is missing. Give degree and cardinality.

:::step{why="Count the names in the heading."}
The degree is 3.
:::

:::step{why="Count the rows. The one with an empty cell is a row too."}
The cardinality is 4.
:::

:::answer
**Degree 3, cardinality 4.** The 12 cells have no name of their own.
:::

:::machine{#fig-x-count spec="dbms-03-ex-count" depth="quick"}
:::
::::

::::example{#ex-same-relation view="row" level="medium" title="Is it the same relation?" adds="order is not part of a relation" depth="quick"}
R has columns (A, B) and rows (1, x), (2, y). S has columns (B, A) and rows (y, 2), (x, 1), (y, 2). Do both show the same relation?

:::step{why="Put the columns of S into the order A, B."}
S has (2, y), (1, x), (2, y).
:::

:::step{why="A set holds (2, y) once."}
S is {(2, y), (1, x)}.
:::

:::step{why="The order of rows does not count."}
This is the same set as R.
:::

:::answer
**Yes.** S as printed has a copy, but as a relation it equals R.
:::
::::

::::example{#ex-largest view="row" level="gate" title="How many instances?" adds="a relation is a subset of all possible rows" depth="quick"}
A has 2 possible values, B has 3. How many tuples can R(A, B) have at most? How many instances of R exist?

:::step{why="Each value of A stands with each value of B."}
$2 \cdot 3 = 6$ tuples are possible.
:::

:::step{why="An instance takes any subset of these 6."}
There are $2^6$ instances.
:::

:::answer
At most **6** tuples, **64** instances.
:::

:::machine{#fig-x-largest spec="dbms-03-ex-largest" depth="quick"}
:::
::::

:::pyq{id="cse-2023-cs-6" view="row" title="What degree means" tests="trick-degree-heading" depth="quick"}
:::

:::practice{id="nx-dbms-03-01-q01" view="row" title="Two sizes" depth="quick"}
:::
:::practice{id="nx-dbms-03-01-q02" view="row" title="What must hold in a relation?" depth="quick"}
:::

## What NULL means

**Picture it:** the form asks for a phone number, and the field is empty. Why? Perhaps this person has none. Perhaps they have one and nobody asked.

Perhaps the field does not fit at all, like “maiden name” for a company. The database sees only one thing: an empty place. What shall it answer when you ask “is the number 98450”?

:::machine{#fig-empty spec="dbms-03-empty" depth="quick"}
:::

:::note{#rule-null title="Rule: the third answer" depth="quick"}
- NULL means: no value here. It is not 0, not an empty text, and not equal to another NULL.
- Every comparison with NULL is **unknown**.
- A search keeps only the rows with the answer **true**.

| and | or | not |
|---|---|---|
| one false makes it **false** | one true makes it **true** | not unknown is **unknown** |
| otherwise one unknown makes it unknown | otherwise one unknown makes it unknown | |
:::

::::example{#ex-zoya level="medium" title="One row, three questions" depth="quick"}
Zoya has year 1 and no department. Is the row found by (a) dept_id = CS, (b) dept_id ≠ CS, (c) dept_id = CS or dept_id ≠ CS?

:::step{why="An empty place is compared."}
(a) is unknown.
:::

:::step{why="The same empty place is compared."}
(b) is unknown.
:::

:::step{why="Neither side is true."}
(c) unknown or unknown is unknown.
:::

:::answer
**By none of them.** Only the test “dept_id is empty” finds this row.
:::
::::

**Spot it:** a dash or NULL in a printed table, “unknown”, a count that does not add up.

:::trick{#trick-put-any-value title="Put two values into the empty place" depth="quick"}
Imagine first one value in the empty place, then another. If the whole condition comes out the same for **every** value, it is this answer. If it changes, it is unknown.

- **Works when:** each empty place stands **once** in the condition.
- **Fails when:** it stands twice. “x = CS or x ≠ CS” is true for every value, but a DBMS works step by step and says unknown.
- **Example:** x = 5 and 2 > 3: false for every x, so false.
:::

::::example{#ex-both-halves view="row" level="easy" title="A question and its opposite" adds="unknown rows are in neither list" depth="quick"}
Four students have the departments CS, EE, CS and NULL. How many are found by “= CS”, how many by “≠ CS”?

:::step{why="Two students have CS."}
“= CS” finds 2.
:::

:::step{why="Only EE is a value that is not CS."}
“≠ CS” finds 1.
:::

:::answer
**2 and 1.** The fourth student is in neither list.
:::

:::machine{#fig-x-both-halves spec="dbms-03-ex-both-halves" depth="quick"}
:::
::::

::::example{#ex-two-nulls view="row" level="medium" title="Two empty places" adds="NULL is not equal to NULL" depth="quick"}
Vik and Zoya both have no department. Does the question “which pairs of students have the same dept_id?” find this pair?

:::step{why="Both places are empty."}
The test is NULL = NULL.
:::

:::step{why="Every comparison with NULL is unknown."}
The pair does not pass.
:::

:::answer
**No.** Two unknown departments may be two different ones.
:::
::::

::::example{#ex-and-or view="row" level="gate" title="Unknown meets true and false" adds="one side can decide alone" depth="quick"}
Ravi (CS, year 2), Omar (ME, year 1), Zoya (NULL, year 1), Vik (NULL, year 4). Who is found by “CS or year 1”, and who by “CS and year 1”?

:::step{why="One true decides “or”."}
Zoya: unknown or true is true.
:::

:::step{why="Neither side is true."}
Vik: unknown or false is unknown.
:::

:::step{why="“and” needs two true answers, and no row has them."}
“and” finds nobody.
:::

:::answer
“or” finds **Ravi, Omar and Zoya**. “and” finds **nobody**.
:::

:::machine{#fig-x-and-or spec="dbms-03-ex-and-or" depth="quick"}
:::
::::

:::practice{id="nx-dbms-03-01-q03" view="row" title="Counting around empty places" depth="quick"}
:::
:::practice{id="nx-dbms-03-01-q04" view="row" title="A condition with an empty place" depth="quick"}
:::
:::practice{id="nx-dbms-03-01-q05" view="row" title="Reading an empty place" depth="quick"}
:::


:::summary{#summary title="On one screen"}
- A relation is a set of tuples: no order of rows or columns, no copies.
- Degree = attributes (schema). Cardinality = tuples (instance).
- At most $d_1 \cdots d_n$ tuples, and $2^{d_1 \cdots d_n}$ instances.
- NULL is no value. Every comparison with it is unknown, even NULL = NULL.
- One false decides “and”, one true decides “or”, and only true rows are found.
:::

Next: a set has no two equal rows. So all columns together tell the rows apart. How few columns are enough?
