---
id: many-tables
subject: sql
chapter: joining-tables
title: Joining three tables and more
order: 2
prerequisites: [inner-join]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 2.6 (Joins Between Tables), 7.2.1 (The FROM Clause) and 7.3.3 (DISTINCT)."
updated: "2026-12-28"
---

“Who is in the Databases class?” The teacher wants a list of names. The names stand in `student`, the title in `course`. You can join two tables by now, so you look for the value that both share. **There is none that says who takes what.**

Scope: **GATE 2027**, and the usual first task of an SQL interview.

:::why{#why}
- **The problem:** One student takes many courses, and one course has many students. The names are in one table, the titles in another.
- **The obvious way:** Put a column `course_id` into `student`. Then the two tables touch.
- **Where it hurts:** Asha takes three courses, and one cell holds one value. Three rows for Asha would repeat her name, her department and her cgpa three times.
- **The idea:** Give each pair “this student, this course” a row of its own, in a table between the two. A question then walks from table to table, one join for each step.
:::

:::terms{#terms}
- **Table in between:** A table whose rows only connect two others, as `enrolled` connects a student with a course. Books call it a junction table.
- **Many to many:** One row here can have many partners there, and the other way round.
- **Path:** The tables from one fact of the question to the other, each touching the next.
- **Two roads:** Two different ways to join the same two tables. They answer different questions.
:::

## A road that looks right

`student` and `course` do have a column in common: `dept_id`. So why not join on that? Ask for the courses of Omar in both ways.

:::machine{#fig-guess spec="sql-04-m-guess" depth="quick"}
:::

- Both queries run. Nothing warns you.
- `dept_id` in `course` says which department **owns** the course. It says nothing about who takes it.
- A common column is not enough. The path must mean what the question means.

## Follow the numbers, by hand

Now find the names for Databases on paper. A third list is on the table: one line for each student in each course.

:::machine{#fig-by-hand spec="sql-04-m-by-hand" depth="quick"}
:::

1. Find the title. Read its code: `C1`.
2. In the list between them, take the lines with `C1`. Read their roll numbers.
3. Look up these numbers in the list of students. Read the names.

SQL needs the same three tables, and one condition for each step between them:

:::sql{#sql-first db="college" title="Students and marks in Databases"}
```sql
SELECT s.name, e.marks
FROM student s
JOIN enrolled e ON e.roll = s.roll
JOIN course c ON c.course_id = e.course_id
WHERE c.title = 'Databases'
ORDER BY s.roll;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A join of three tables is two ordinary joins. The first makes **one** wider table. The second joins that table with the next one. You never have to think about more than two at a time.
:::

:::world{#world}
- **A shop:** Customer, order, line of the order, product. “What do people in Delhi buy?” walks through all four.
- **A film site:** Film, cast, actor. The cast table holds only pairs of numbers.
- **Rights at work:** User, role of the user, role, permission. Each click on a page may ask this path.
- **When not to:** Do not add a table from which you need neither a column nor a filter, and which does not lie on the path. It can only lose or repeat rows.
:::

## Walk along the foreign keys

**Picture it:** you change trains. You know where you start and where you want to go, and the network map shows which lines meet. Only the stations on your way matter.

- The tables are the stations, the foreign keys are the lines.
- Mark the tables that hold the facts of the question. Then find the arrows that lead from one to the other.

:::machine{#fig-path spec="sql-04-m-path" depth="quick"}
:::

**Rule:** $n$ tables need at least $n - 1$ conditions between them. With fewer, one table is connected to nothing, and its rows are multiplied into the answer.

::::example{#ex-path level="medium" title="From the words to the joins" depth="quick"}
“Print the names of the students who have more than 80 marks in a course given by Leela.”

:::step{why="Underline each fact and write its table beside it. Names of people stand in two tables here, so be exact."}
Student's name: `student`. Marks: `enrolled`. Leela: `teacher`.
:::

:::step{why="Do these three touch? enrolled touches student, but not teacher. One table is missing."}
`enrolled.course_id` leads to `course`, and `course.teacher_id` leads to `teacher`.
:::

:::step{why="Four tables, so three conditions. Count them before you go on."}
`e.roll = s.roll`, `c.course_id = e.course_id`, `t.teacher_id = c.teacher_id`.
:::

:::step{why="Filters and columns come last."}
`WHERE t.name = 'Leela' AND e.marks > 80`, then `SELECT s.name`.
:::

:::answer
**Nisha**, with 82 marks in Circuits. `course` gives neither a column nor a filter, but without it the path is broken.
:::
::::

**Spot it:** the question speaks about two things that share no column with the right meaning: a student and a teacher, a customer and a product.

:::trick{#trick-count title="Tables minus one" depth="quick"}
In a query with commas, count the tables in `FROM`. Then count the conditions that name two **different** tables. You need at least one fewer than there are tables.

- **Works when:** you want to find a forgotten join quickly, in an exam or in your own query.
- **Fails when:** there are enough conditions, but two of them connect the same pair and leave a third table alone. Check that every table is reached.
- **Example:** 4 tables, 2 joining conditions and 3 filters: a join is missing.
:::

::::example{#ex-three view="row" level="easy" title="Two joins, step by step" adds="the second join works on the result of the first" depth="quick"}
Print name and title for every mark of at least 90. Begin at the table in between.

:::step{why="Each row of enrolled has exactly one student and exactly one course."}
So both joins go to a key, and no row is repeated.
:::

:::step{why="The filter runs after both joins."}
12 rows are joined, 3 have at least 90 marks.
:::

:::answer
**3 rows:** Asha in Algorithms, Divya in Databases and in Algorithms.
:::

:::machine{#fig-ex-three spec="sql-04-m-ex-three" depth="quick"}
:::
::::

::::example{#ex-shop view="row" level="medium" title="Four tables of a shop" adds="a longer path with two tables that print nothing" depth="quick"}
Which products were ordered by customers from Delhi?

:::step{why="The city is in customer, the product name in product."}
An order belongs to a customer. A line of the order (`item`) names the product.
:::

:::step{why="Four tables, three conditions."}
customer, orders, item, product.
:::

:::answer
**Pen, Notebook, Lamp, Backpack and Mug**, each once because of `DISTINCT`. Nothing of `orders` or `item` is printed, but both are needed.
:::

:::machine{#fig-ex-shop spec="sql-04-m-ex-shop" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="gate" title="A table too many" adds="a table that prints nothing can still remove rows" depth="quick"}
A query prints title and building of all courses. Somebody adds `JOIN teacher t ON t.teacher_id = c.teacher_id`, “in case we need it later”. Is the answer still the same?

:::step{why="An inner join keeps only rows with a partner."}
Robotics has no teacher, so its row goes.
:::

:::step{why="Can the join also repeat rows?"}
Not here: `teacher_id` is the key of `teacher`.
:::

:::answer
**No: 5 rows instead of 6.** It stays the same only if the foreign key is never `NULL` and points at a key.
:::

:::machine{#fig-ex-lost spec="sql-04-m-ex-lost" depth="quick"}
:::
::::

:::pyq{id="cse-2003-cs-86" view="row" title="What does this query compute?" tests="fig-path,ex-path" depth="quick"}
:::
:::pyq{id="cse-2001-b-69-c" view="row" title="Centres with a high score" tests="fig-path,trick-count" depth="quick"}
:::
:::pyq{id="cse-1993-ii-c-23" view="row" title="An A in a course by Ramesh" tests="fig-path,ex-path" depth="quick"}
:::
:::pyq{id="cse-1991-b-12-a" view="row" title="Parts, suppliers and projects" tests="fig-path,trick-count" depth="quick"}
:::
:::practice{id="nx-sql-04-02-q01" view="row" title="How many conditions at least?" depth="quick"}
:::
:::practice{id="nx-sql-04-02-q02" view="row" title="Which table can be left out?" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s03" view="row" depth="quick"}
:::

## Two roads to one table

**Picture it:** you want to meet a friend at the chess club. It is not enough that the club meets on Thursday, and that somebody is free on Thursday. **The same person** must be in the club and be free on that day.

- The last table touches two tables that are already there.
- So it needs two conditions, and one row must fulfil both at once.

:::machine{#fig-club spec="sql-04-r-club" depth="quick"}
:::

**Rule:** if a new table touches two tables of the path, write both conditions, joined with `AND`. One row of the answer is one story: every value in it must be about the same person, the same day, the same thing.

::::example{#ex-roads level="medium" title="Three tables that form a ring" depth="quick"}
`in_club(student, club)`, `meets(club, day)`, `free(student, day)`. Who can come to at least one meeting of an own club?

:::step{why="Say one row of the answer as a sentence."}
“This student is in this club, the club meets on this day, and this student is free on this day.”
:::

:::step{why="Every word that comes twice in the sentence is one condition."}
Club: `m.club = i.club`. Day: `f.day = m.day`. Student: `f.student = i.student`.
:::

:::step{why="One such row is enough for a student, but there may be more."}
`SELECT DISTINCT i.student`.
:::

:::answer
**Asha.** Ravi is in the chess club, but he is free only on Friday. Three tables, and here **three** conditions.
:::
::::

**Spot it:** “that they like”, “their own”, “of the same department”. A small word ties the end of the path back to its beginning.

:::trick{#trick-sentence title="Say one row aloud" depth="quick"}
Read one row of the join as a sentence with “this”: this student, this club, this day. Each thing named twice needs an equality.

- **Works when:** the question wants at least one fitting combination.
- **Fails when:** it says “only” or “all”. One row cannot show that nothing else exists. That needs `NOT EXISTS`.
- **Example:** “works on a project of the own department”: the department comes twice, so `p.dept_id = e.dept_id`.
:::

::::example{#ex-one view="row" level="easy" title="One condition is forgotten" adds="the missing half of a ring lets other people's rows in" depth="quick"}
Leave out `f.student = i.student`. Who is printed now?

:::step{why="Now anybody's free day is good enough."}
Omar's drama club meets on Friday. Ravi is free on Friday.
:::

:::answer
**Asha, Omar and Ravi.** Everybody is in the answer. It looks like good news, and it is wrong.
:::

:::machine{#fig-ex-one spec="sql-04-r-ex-one" depth="quick"}
:::
::::

::::example{#ex-own view="row" level="medium" title="A project of the own department" adds="the second road can also be tested for being different" depth="quick"}
`works(who, title)` says who works on what, and `person` and `project` both name a department. Print the work on projects of the own department. How do you find the rest?

:::step{why="works leads from the person to the project. The department stands at both ends."}
`p.dept = e.dept` closes the ring.
:::

:::step{why="For the rest, the ring must be open."}
Write `p.dept <> e.dept` in its place.
:::

:::answer
**Bala and Gita**, and with `<>` only Hari. Somebody without a department is in neither list, because `NULL` gives unknown both times.
:::

:::machine{#fig-ex-own spec="sql-04-r-ex-own" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="gate" title="The same table under two names" adds="two roads to one table that end at different rows" depth="quick"}
Which students walk to another building for a course? Print their own building and that of the course.

:::step{why="Two buildings stand in one row of the answer, so department is needed twice."}
`department ds` for the student, `department dc` for the course.
:::

:::step{why="With one copy only, both conditions would have to hold for the same department."}
`d.dept_id = s.dept_id AND d.dept_id = c.dept_id` finds the students who stay at home.
:::

:::answer
**Nisha:** from Block B to Block A, for Databases.
:::

:::machine{#fig-ex-twice spec="sql-04-r-ex-twice" depth="quick"}
:::
::::

:::pyq{id="cse-1998-a-59-a" view="row" title="Parlours with an ice cream they like" tests="fig-club,trick-sentence,ex-one" depth="quick"}
:::
:::practice{id="nx-sql-04-02-q03" view="row" title="One copy or two?" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s05" view="row" depth="quick"}
:::

## The same names several times

**Picture it:** you ask in the hostel, “Who has a good mark?” Asha answers for Databases, and again for Algorithms. She is one person, but you have heard her name twice.

- A join gives one row for each **combination**: here for each mark, not for each student.
- `DISTINCT` compares the finished rows and keeps one of each.

:::machine{#fig-names spec="sql-04-d-names" depth="quick"}
:::

**Rule:** `DISTINCT` stands once, after `SELECT`, and looks at **all** printed columns together. To keep different people apart, print the key as well.

::::example{#ex-names level="medium" title="Is DISTINCT needed?" depth="quick"}
“Print roll number and name of the students who have at least 88 marks in some course.”

:::step{why="Ask what one row of the join stands for."}
One row of `enrolled`: one student in one course.
:::

:::step{why="Can the printed columns be equal in two of these rows?"}
Yes. Asha and Divya each have more than one such mark. The course is not printed.
:::

:::step{why="The question asks for students, so each may come only once."}
`SELECT DISTINCT s.roll, s.name`.
:::

:::answer
**2 rows**, Asha and Divya. Without `DISTINCT` there are 5.
:::
::::

**Spot it:** the question says “the students who …” or “at least one”, and the join went through a table with many rows for each of them.

:::trick{#trick-need title="When you can leave DISTINCT out" depth="quick"}
Look at each join. If it goes **to a key**, it adds no rows. If all do, and you print the key of the first table, no two rows are equal.

- **Works when:** you check every join of the path, and the starting key is printed.
- **Fails when:** one join goes the other way, from `student` to `enrolled`: a student has many rows there.
- **Example:** `enrolled` to `student` to `department`, printing `roll, course_id`: no `DISTINCT` needed.
:::

::::example{#ex-ravi view="row" level="easy" title="Two people, one name" adds="without the key DISTINCT merges different people" depth="quick"}
How many rows do `SELECT DISTINCT name` and `SELECT DISTINCT roll, name` give for the students with a cgpa below 8.5?

:::step{why="Only the printed columns are compared."}
Two rows say Ravi. One of them is removed in the first query.
:::

:::answer
**4 and 5.** The first list has lost a student.
:::

:::machine{#fig-ex-ravi spec="sql-04-d-ex-ravi" depth="quick"}
:::
::::

::::example{#ex-late view="row" level="medium" title="A place with many good students" adds="many different rows can become equal when columns are dropped" depth="quick"}
In which buildings do students sit who have more than 80 marks in some course?

:::step{why="The joined rows are all different: other students, other courses."}
6 marks are above 80.
:::

:::step{why="SELECT keeps only the building. Now most rows look alike."}
Block A five times, Block B once.
:::

:::answer
**Block A and Block B.** `DISTINCT` runs after `SELECT`, so it sees only the building.
:::

:::machine{#fig-ex-late spec="sql-04-d-ex-late" depth="quick"}
:::
::::

::::example{#ex-hide view="row" level="gate" title="DISTINCT hides a missing join" adds="a clean looking list is no proof of a right join" depth="quick"}
`SELECT DISTINCT s.name FROM student s, enrolled e, course c WHERE e.roll = s.roll AND c.title = 'Networks'`. Who is printed?

:::step{why="Three tables, and only one condition between two of them."}
`course` is connected to nothing. The filter leaves its one row Networks.
:::

:::step{why="So every row of enrolled meets Networks."}
All students who take **any** course come out, and `DISTINCT` tidies the list.
:::

:::answer
**Asha, Ravi, Nisha, Omar, Divya and Kiran.** Right would be Asha and Divya. Repeated rows are a warning: find their reason before you remove them.
:::
::::

:::practice{id="nx-sql-04-02-q04" view="row" title="Count with and without DISTINCT" depth="quick"}
:::
:::practice{id="nx-sql-04-02-q05" view="row" title="Where is DISTINCT not needed?" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s06" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-02-s07" view="row" depth="quick"}
:::

:::summary{#summary}
- Mark the tables that hold the facts, then follow the foreign keys from one to the other.
- Many to many always goes through a table in between.
- $n$ tables need at least $n - 1$ conditions, and every table must be reached.
- A common column is not enough: the path must mean what the question means.
- A table that touches two others needs both conditions in one row.
- The same table can stand in `FROM` twice, under two names.
- A join repeats people. `DISTINCT` compares only the printed columns, so print the key.
:::
