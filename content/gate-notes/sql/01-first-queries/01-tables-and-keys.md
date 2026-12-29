---
id: tables-and-keys
subject: sql
chapter: first-queries
title: "Tables, rows and keys"
order: 1
prerequisites: []
pyq_topics: []
est_minutes: 40
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 5.5 (Constraints) and 7.8 (Row values in counts)."
updated: "2026-12-28"
---

It is admission day. 2,000 students have filled in a slip of paper, and the slips lie in a shoebox. The principal asks: “How many are in the second year?”
**Somebody must read all 2,000.** Tomorrow there is another question, and everything starts again.

This course teaches the language in which you can ask such questions and get the answer at once: **SQL**. Everything in it works on tables, so we begin there.

- **Chapters 1 to 3:** one table. Choose columns, choose rows, work with values.
- **Chapters 4 to 6:** several tables. Join, count in groups, put a query inside a query. This is what GATE asks most.
- **After that:** windows, recursion, changing tables, speed, and the patterns of interviews.

Scope: **GATE 2027**, and the ground for every later chapter.

:::why{#why}
- **The problem:** 2,000 slips, a new question every day, and answers that must be right.
- **The obvious way:** Type each slip as a line of text and search in the text.
- **Where it hurts:** One slip says “2nd year”, the next “second yr”, a third only “2”. A search for one of them misses the others, and nobody notices.
- **The idea:** All slips answer the same questions. Give each question a column and each slip a row. Then a program always knows where to look. This is a **table**.
:::

:::terms{#terms}
- **Table:** Rows with the same columns, under one name. Books on theory call it a *relation*.
- **Row:** One thing the table knows about, for example one student.
- **Column:** One question that every row answers, with one kind of value.
- **NULL:** No value is known here. It is not zero, and not an empty text.
- **Primary key:** The column, or columns, whose value names exactly one row.
- **Foreign key:** A column that holds the key of a row in another table.
:::

## From a shoebox to a table

:::machine{#fig-slips spec="sql-01-slips" depth="quick"}
:::

- “2nd year” and “second yr” have become the same number. Now a program can compare them.
- Rows have **no position**. There is no “third row” until a query asks for an order.

Do it once by hand for the slip *“Omar, first year, mechanical”*:

1. Name: `Omar`.
2. Year: the question wants a number, so `1`, not “first”.
3. Department: the list of departments calls it `ME`.
4. The new student needs a roll number that nobody has. The office gives `4`.

The finished row is `4, Omar, ME, 1`. And this is your first query. It means: show all columns (`*`) of the table `student`.

:::sql{#sql-first db="college" title="Everything in one table"}
```sql
SELECT *
FROM student;
```
:::

Change `student` to `teacher` or `course`, and run it again.

:::world{#world}
- **Your phone:** Contacts, messages and calls stand in tables of a small database called SQLite.
- **A railway ticket:** One table knows the trains, one the passengers, one the bookings. The PNR is the key of a booking.
- **Your Aadhaar number:** It exists because names repeat. It is a key for people.
- **When a table is the wrong tool:** Photos and videos are kept as files. The table keeps only where they are.
:::

## What does one row stand for?

**Picture it:** you find a school register with 200 lines. Are there 200 pupils? If each line is one pupil **on one day**, there may be only 20.

- Before you count or add anything, finish this sentence: “One row is …”.
- The answer is often two things together: a student **in** a course.

:::machine{#fig-grain spec="sql-01-grain" depth="quick"}
:::

**Rule:** one row is the smallest thing that all its facts are about. Take away one part of the sentence, and the facts no longer have one meaning.

::::example{#ex-grain level="easy" title="Say what a row is" depth="quick"}
`works_on(emp_id, project_id, hours)` has 9 rows. Does the company have 9 people?

:::step{why="Read one row aloud, with all its columns."}
“Employee 2 works 20 hours on project 100.”
:::

:::step{why="Leave one part out and see whether the fact still has one meaning."}
“Employee 2 works 20 hours”: on what? He also has 15 hours on project 101.
:::

:::answer
**No.** One row is one employee **on one project**. The 9 rows are 9 such pairs.
:::
::::

**Spot it:** “how many …”, “the total of …”, or a table whose name is not a thing but an event: `enrolled`, `works_on`, `payment`.

:::trick{#trick-aloud title="Read one row aloud" depth="quick"}
Say a row as a whole sentence, then leave out one column that is an id. If the sentence now fits two rows, that column belongs to what a row is.

- **Works when:** the table has sensible column names.
- **Fails when:** rows are repeated by mistake. Then the sentence fits two rows although nothing is missing.
- **Example:** “In C1 the marks are 88.” Whose? So `roll` belongs to it.
:::

::::example{#ex-item view="row" level="easy" title="How many orders are there?" adds="two tables may count different things" depth="quick"}
`orders` has 3 rows for these days, `item` has 4. The manager wants the number of orders. Which table do you count?

:::step{why="Say the sentence for each table."}
`orders`: one order. `item`: one product in one order.
:::

:::answer
**Count `orders`: 3.** In `item`, an order with two products stands twice.
:::

:::machine{#fig-ex-item spec="sql-01-ex-item" depth="quick"}
:::
::::

::::example{#ex-event view="row" level="medium" title="Attendance without a date" adds="a missing column decides what can never be asked" depth="quick"}
A teacher keeps `attendance(roll, status)`, one row for each student. What goes wrong on the second day?

:::step{why="One row is one student, so there is one place for the status."}
Tuesday’s value overwrites Monday’s.
:::

:::step{why="The fact is about a student on a day. The row must be about the same."}
Add the column `day`. One row is now one student on one day.
:::

:::answer
**Monday is lost.** With `day`, 30 students and 200 days need 6,000 rows, and every question about a day can be answered.
:::

:::machine{#fig-ex-event spec="sql-01-ex-event" depth="quick"}
:::
::::

::::example{#ex-count-rows view="row" level="gate" title="Count the rows before you see them" adds="the sentence gives the size of the table" depth="quick"}
60 students choose 4 of 7 courses each. Every course has 3 tests, and nobody misses one. `score(roll, course_id, test_no, marks)` has how many rows?

:::step{why="Say the sentence first."}
One row is one student in one course in one test.
:::

:::step{why="Count such things. The 7 does not matter: nobody takes all of them."}
$60 \times 4 \times 3 = 720$.
:::

:::answer
**720 rows.** Check with one student: 4 courses, 3 tests, 12 rows, and $60 \times 12 = 720$.
:::
::::

:::practice{id="nx-sql-01-01-q01" view="row" title="What is one row of result?" depth="quick"}
:::
:::practice{id="nx-sql-01-01-q02" view="row" title="How many rows of result?" depth="quick"}
:::
:::solve{id="nx-sql-01-01-s01" view="row" depth="quick"}
:::

## Which column can be the key?

**Picture it:** you phone the hostel and ask for Ravi. “Which Ravi?” There are two. With “roll number 7” there is no second question.

- A name **describes** a row. A key **names** it: one value, one row.
- The key is a promise about all rows, also about those that come next year.

:::machine{#fig-key spec="sql-01-key" depth="quick"}
:::

**Rule:** a key never repeats and is never `NULL`. If one column is not enough, two or more together can be the key.

Declare it with `PRIMARY KEY`, and the database refuses every row that breaks the promise. A table has at most one primary key. Other columns that never repeat are declared `UNIQUE`.

::::example{#ex-key level="easy" title="Choose a key for teachers" depth="quick"}
`teacher(teacher_id, name, dept_id, salary)` holds 5 rows, and all 5 names are different. Which column is the key?

:::step{why="Ask of each column: may two rows ever have the same value?"}
Two teachers may earn the same, work in one department, or be called Meera.
:::

:::step{why="Different names today are luck, not a rule."}
Only `teacher_id` is given out so that it never repeats.
:::

:::answer
**`teacher_id`.** The rows of today can show that a column is **not** a key. They can never show that it is one.
:::
::::

**Spot it:** “uniquely identifies”, “which of these can be a key”, or two rows that you cannot tell apart.

:::trick{#trick-different title="Rows against different values" depth="quick"}
Count the rows, then the different values of the column. Fewer values than rows: it is no key. For two columns, count the different pairs.

- **Works when:** you want to rule a column out.
- **Fails when:** you want to prove a key. All 5 teachers have different names, and still the name is no key.
- **Example:** 8 students, 7 different names: `name` is out.
:::

::::example{#ex-phone view="row" level="easy" title="The phone number as key" adds="a key that changes, or is shared, breaks" depth="quick"}
A shop takes the phone number as the key of `customer`. All numbers are different today. Is this a good key?

:::step{why="May two rows have the same value?"}
A family shares one phone. The second member cannot get an account.
:::

:::step{why="May the value change?"}
Yes. Then every table that has stored the old number points at nobody.
:::

:::answer
**No.** Give each customer a number that means nothing. It never has a reason to change.
:::

:::machine{#fig-ex-phone spec="sql-01-ex-phone" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="medium" title="Two columns as the key" adds="each part may repeat, only the pair may not" depth="quick"}
In `enrolled`, students repeat and courses repeat. Which rule stops two marks for one student in one course?

:::step{why="One row is one student in one course, so these two name the row."}
`PRIMARY KEY (roll, course_id)`.
:::

:::answer
**The pair is the key.** (2, C2) may come although both values are there already. (1, C1) may not come twice.
:::

:::machine{#fig-ex-pair spec="sql-01-ex-pair" depth="quick"}
:::
::::

::::example{#ex-cand view="row" level="gate" title="Which sets can still be a key?" adds="testing sets of columns against given rows" depth="quick"}
`r(a, b, c)` holds (1, 5, 7), (1, 6, 8), (2, 5, 8), (3, 6, 9). Which sets of columns are not ruled out by these rows?

:::step{why="One column first: a repeated value ends it."}
`a` repeats 1, `b` repeats 5, `c` repeats 8. None is left.
:::

:::step{why="Then pairs: two rows must agree in both columns to end it."}
(a, b), (a, c) and (b, c) are different in all four rows.
:::

:::answer
**Every set of two or more columns.** Which one *is* the key, only the meaning of the columns can say.
:::

:::machine{#fig-ex-cand spec="sql-01-ex-cand" depth="quick"}
:::
::::

:::practice{id="nx-sql-01-01-q03" view="row" title="All values are different. So what?" depth="quick"}
:::
:::practice{id="nx-sql-01-01-q04" view="row" title="How many sets can be a key?" depth="quick"}
:::
:::solve{id="nx-sql-01-01-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-01-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-01-01-s05" view="row" depth="quick"}
:::

## What does this value point to?

**Picture it:** a library card says “borrowed: book 4711”. The title is not on the card. You go to the shelf list and look for 4711. The number is there **to be looked up**.

- `CS` in the row of a student is such a number: it is the key of a row in `department`.
- So the name of the department is written once, however many students it has.

:::machine{#fig-point spec="sql-01-point" depth="quick"}
:::

**Rule:** a foreign key holds the key of an existing row, or `NULL`. Many rows may hold the same value.

The line goes from the many to the one: from the student to the department. With `REFERENCES`, the database watches both ends. How a join follows these lines: [Joining two tables](lesson:inner-join).

::::example{#ex-point level="easy" title="Find the lines in the college" depth="quick"}
`course(course_id, title, dept_id, credits, teacher_id)`. Which columns point away, and where to?

:::step{why="Look for columns that are the key of another table."}
`dept_id` is the key of `department`, `teacher_id` the key of `teacher`.
:::

:::step{why="Check the direction: which side may repeat the value?"}
A teacher may give many courses, so `teacher_id` repeats in `course`.
:::

:::answer
**Two lines leave `course`:** to `department` and to `teacher`. `course_id` is its own key and points nowhere.
:::
::::

**Spot it:** a column called `something_id` that is not the key of its own table, or the word `REFERENCES`.

:::trick{#trick-many title="The many hold the one" depth="quick"}
Say “one … has many …”. The foreign key stands in the table of the **many**, never in the table of the one.

- **Works when:** one side has at most one partner, as a student has one department.
- **Fails when:** both sides have many: students and courses. Then a table between them holds two foreign keys, as `enrolled` does.
- **Example:** one customer has many orders, so `orders` holds `customer_id`.
:::

::::example{#ex-self view="row" level="easy" title="A table that points at itself" adds="the other table can be the same one" depth="quick"}
`teacher` has a column `head_id`. Which table does T1 in this column belong to?

:::step{why="Which table has keys that look like T1?"}
`teacher` itself: a head is a teacher too.
:::

:::answer
**The same table.** T2 and T5 point at T1, so Meera leads Arun and Kabir. Managers of employees are kept in the same way.
:::

:::machine{#fig-ex-self spec="sql-01-ex-self" depth="quick"}
:::
::::

::::example{#ex-refuse view="row" level="medium" title="What the database refuses" adds="the rule also guards the row that is pointed at" depth="quick"}
Four statements: a student with department XX, one with `NULL`, deleting CS (Asha is there), deleting CH (empty). Which are refused?

:::step{why="A value must exist on the other side."}
XX does not. `NULL` is no value, so it may stay.
:::

:::step{why="After a delete, no line may end in the air."}
Asha points at CS. Nobody points at CH.
:::

:::answer
**The first and the third.** What else may happen at a delete, such as `CASCADE`: [Foreign keys](lesson:foreign-keys).
:::

:::machine{#fig-ex-refuse spec="sql-01-ex-refuse" depth="quick"}
:::
::::

::::example{#ex-order view="row" level="gate" title="In which order can the tables be filled?" adds="foreign keys fix the order of inserts" depth="quick"}
`department`, `teacher` (points at department), `course` (points at both), `enrolled` (points at `course` and `student`), `student` (points at department). All are empty. Which table is filled first, and which last?

:::step{why="A row may come only when the row it points at is there."}
`department` points at nothing: it is first. Then `teacher` and `student`, in any order.
:::

:::step{why="course needs teacher, and enrolled needs course and student."}
`course` comes after `teacher`, `enrolled` after everything.
:::

:::answer
**First `department`, last `enrolled`.** To empty the tables, go the other way round.
:::
::::

:::practice{id="nx-sql-01-01-q05" view="row" title="Which row cannot be there?" depth="quick"}
:::
:::practice{id="nx-sql-01-01-q06" view="row" title="Which statements are refused?" depth="quick"}
:::
:::solve{id="nx-sql-01-01-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- A table gives each question a column and each thing a row. Rows have no position.
- First finish the sentence “One row is …”. Counting rows counts exactly that.
- A key never repeats and is never `NULL`. It may need two columns.
- Rows can show that a column is no key. They cannot prove that it is one.
- A foreign key holds the key of an existing row, or `NULL`. It stands on the side of the many.
- `SELECT * FROM t` shows the whole table.
:::
