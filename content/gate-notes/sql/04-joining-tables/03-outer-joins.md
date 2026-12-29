---
id: outer-joins
subject: sql
chapter: joining-tables
title: LEFT, RIGHT and FULL JOIN
order: 3
prerequisites: [many-tables]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, sections 2.6 (Joins Between Tables), 7.2.1 (The FROM Clause) and 9.21 (Aggregate Functions), and the JOIN clause page of the MySQL 8.4 manual."
updated: "2026-12-28"
---

The railway writes to every passenger: “These are your bookings.” You join `passenger` and `booking` and hand over the list. A day later Zoya Sheikh calls: no mail came. **The name is not on the list at all.** Zoya has an account but has not booked yet, so the join left it out without a word.

Scope: **GATE 2027**, and a favourite of SQL interviews: “find those who have none”.

:::why{#why}
- **The problem:** A list must show everybody, also those who have nothing beside their name.
- **The obvious way:** Join the two tables, as before.
- **Where it hurts:** A join writes one row for each pair. Zoya is in no pair, so in no row. No error tells you.
- **The idea:** Say which table must be complete. Its rows without a partner are written too, with `NULL` in the empty places.
:::

:::terms{#terms}
- **Partner:** A row of the other table for which the `ON` condition is true.
- **Inner join:** What you know so far. Only pairs are written.
- **Outer join:** Pairs, and also rows without a partner. `LEFT JOIN` is short for `LEFT OUTER JOIN`.
- **Kept table:** The table whose rows are all in the answer.
:::

## Fill in the list by hand

:::machine{#fig-hand spec="sql-04-o-hand" depth="quick"}
:::

1. Take the passengers one after the other.
2. For each booking of the passenger, write a line.
3. **No booking? Write one line with the name, and leave the rest empty.**

The third step is the whole difference. In SQL it is one word:

:::sql{#sql-first db="railway" title="Every passenger, with the bookings"}
```sql
SELECT p.name, b.pnr,
       b.train_no, b.status
FROM passenger p
LEFT JOIN booking b
  ON b.pid = p.pid
ORDER BY p.pid, b.pnr;
```
:::

Open it, take the word `LEFT` away and run it again: 13 rows, and Zoya is gone. **How it runs** shows you at which step.

:::intuition{#picture title="Keep this picture" depth="quick"}
`ON` draws the lines between the two tables. The word before `JOIN` only decides what happens to the rows **without** a line.
:::

:::world{#world}
- **Attendance:** All pupils of the class, with a mark if they were there. The empty places are the point of the list.
- **A shop:** Customers who registered and never ordered. They get a voucher.
- **Two bank statements:** Match them line by line. What stands on one side only is a mistake to look into.
- **When not to:** If a row without a partner means nothing to the question, use a plain `JOIN`. “Students with their marks” does not want students without any.
:::

## Keep who has no partner

**Picture it:** a dance evening. Some people have a partner, some do not. The door list may name the couples only, or also everybody who came alone.

- `LEFT JOIN` keeps all rows of the table **before** the word.
- `RIGHT JOIN` keeps all rows of the table **after** it.
- `FULL JOIN` keeps both.

:::machine{#fig-kinds spec="sql-04-o-kinds" depth="quick"}
:::

**Rule:** rows of a `FULL JOIN` = pairs + lonely rows on the left + lonely rows on the right. For `LEFT` leave out the last number, for `RIGHT` the middle one, for the inner join both.

::::example{#ex-count level="medium" title="Count the rows of all four joins" depth="quick"}
Column `x` of `r` holds 5, 5, 7, 9. Column `x` of `s` holds 5, 7, 7, 8. How many rows has each join on `r.x = s.x`?

:::step{why="First the pairs. For each value multiply how often it stands on both sides."}
5: $2 \times 1 = 2$. 7: $1 \times 2 = 2$. Together 4 pairs.
:::

:::step{why="Now the rows without a line, on each side for itself."}
Left: 9, so 1 row. Right: 8, so 1 row.
:::

:::step{why="Add only what the kind of join keeps."}
Inner 4, `LEFT` $4 + 1$, `RIGHT` $4 + 1$, `FULL` $4 + 1 + 1$.
:::

:::answer
**4, 5, 5 and 6.** A `LEFT JOIN` can have more rows than the left table: 5 instead of 4.
:::
::::

**Spot it:** “every”, “all … with their … if any”, “also those without”.

:::trick{#trick-first title="Which table must be complete?" depth="quick"}
Put that table first, then write `LEFT JOIN`. You never need `RIGHT JOIN`.

- **Works when:** exactly one table must be complete.
- **Fails when:** both must be. Then it is `FULL JOIN`. MySQL does not have it: there you add the lonely rows of the other side with `UNION ALL`.
- **Example:** “all courses, with the teacher if there is one”: `course LEFT JOIN teacher`.
:::

::::example{#ex-course view="row" level="easy" title="A course without a teacher" adds="a NULL in the foreign key finds no partner, and LEFT JOIN keeps the row" depth="quick"}
Print every course and the name of its teacher.

:::step{why="Every course must be there, so course stands first."}
`FROM course c LEFT JOIN teacher t`
:::

:::step{why="NULL is equal to nothing, so Robotics has no partner."}
It is kept, and the teacher's name is `NULL`.
:::

:::answer
**6 rows.** An inner join gives 5. Kabir gives no course, and is not in the list: `teacher` is not the kept table.
:::

:::machine{#fig-ex-course spec="sql-04-o-ex-course" depth="quick"}
:::
::::

::::example{#ex-turn view="row" level="medium" title="LEFT turned into RIGHT" adds="the side counts, not the word" depth="quick"}
Write `dept d LEFT JOIN student s` with `RIGHT JOIN`.

:::step{why="The kept table is dept. For RIGHT it must stand after the word."}
`student s RIGHT JOIN dept d`, with the same `ON`.
:::

:::answer
**The same rows.** Change only the word and not the order, and you keep the students instead: Zoya comes in, and Block D goes.
:::

:::machine{#fig-ex-turn spec="sql-04-o-ex-turn" depth="quick"}
:::
::::

::::example{#ex-full view="row" level="gate" title="FULL JOIN with copies and a NULL" adds="NULL is a lonely row too, and copies multiply first" depth="quick"}
`a` holds 1, 1, 2, NULL and `b` holds 1, 1, 3. How many rows has `a FULL JOIN b ON a.x = b.x`?

:::step{why="Pairs first."}
$2 \times 2 = 4$.
:::

:::step{why="NULL = anything is not true, so this row has no partner."}
Lonely on the left: 2 and NULL. On the right: 3.
:::

:::answer
**7 rows.** One of them is NULL, NULL. It is a real row of `a`.
:::

:::machine{#fig-ex-full spec="sql-04-o-ex-full" depth="quick"}
:::
::::

:::pyq{id="cse-2018-cs-12" view="row" title="Which join contains the others?" tests="fig-kinds,ex-count" depth="quick"}
:::
:::practice{id="nx-sql-04-03-q01" view="row" title="Rows of a FULL JOIN" depth="quick"}
:::
:::practice{id="nx-sql-04-03-q02" view="row" title="What is true for every table?" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s02" view="row" depth="quick"}
:::

## Find who has no partner

**Picture it:** the teacher collects homework and ticks each name. Whoever has no tick at the end has handed in nothing.

- `LEFT JOIN` makes the list with ticks.
- The empty places are `NULL`. `WHERE … IS NULL` keeps only them.

:::machine{#fig-anti spec="sql-04-n-anti" depth="quick"}
:::

**Rule:** `A LEFT JOIN B ON …  WHERE B.key IS NULL` gives the rows of `A` without a partner in `B`. Test a column of `B` that can never be `NULL` in a real row: its key.

::::example{#ex-unpaid level="medium" title="Which booking is not paid?" depth="quick"}
`booking(pnr, pid, …)` and `payment(pay_id, pnr, amount, method)`.

:::step{why="Bookings are asked for, so they must all be there first."}
`FROM booking b LEFT JOIN payment p ON p.pnr = b.pnr`
:::

:::step{why="Now keep only the rows that had to be filled with NULL."}
`WHERE p.pay_id IS NULL`
:::

:::step{why="Every column of payment is NULL in these rows. Print the booking."}
`SELECT b.pnr, b.status`
:::

:::answer
**4109**, still on the waiting list. Write `p.pnr` or `p.pay_id`, not `b.pnr`: that is the key of `booking` and never `NULL`.
:::
::::

**Spot it:** “never”, “no”, “without any”, “not yet”.

:::trick{#trick-key title="Test the column from ON" depth="quick"}
Take the column of the second table that stands in `ON`. In every pair it was equal to something, so there it is not `NULL`.

- **Works when:** `ON` compares with `=`.
- **Fails when:** you test another column that may be empty in a real row, such as `marks`.
- **Example:** `ON e.roll = s.roll`, so `WHERE e.roll IS NULL`.
:::

::::example{#ex-kabir view="row" level="easy" title="A teacher without a course" adds="the kept table decides who can be found at all" depth="quick"}
Which teacher gives no course?

:::step{why="A teacher is asked for, so teacher is the kept table."}
`teacher t LEFT JOIN course c ON c.teacher_id = t.teacher_id`
:::

:::answer
**Kabir.** With `course` first you would find the opposite: a course without a teacher.
:::

:::machine{#fig-ex-kabir spec="sql-04-n-ex-kabir" depth="quick"}
:::
::::

::::example{#ex-marks view="row" level="medium" title="NULL has two reasons" adds="a real row can hold NULL as well" depth="quick"}
Who takes no course? Compare `e.course_id IS NULL` with `e.marks IS NULL`.

:::step{why="course_id is part of the key of enrolled."}
It is `NULL` only where no partner was found.
:::

:::step{why="Ravi takes Algorithms, and the marks are not known."}
This real row has `NULL` in `marks`.
:::

:::answer
**Ravi (7) and Zoya** take no course. The second query adds Ravi (2), and that is wrong.
:::

:::machine{#fig-ex-marks spec="sql-04-n-ex-marks" depth="quick"}
:::
::::

::::example{#ex-notin view="row" level="gate" title="NOT IN finds nothing" adds="one NULL in the list empties the other way of asking" depth="quick"}
Which seats of train 29311 are free? Somebody writes `seat_no NOT IN (SELECT seat_no FROM booking …)`.

:::step{why="NOT IN means: different from every value of the list."}
Booking 4113 was cancelled and has no seat. It puts a `NULL` into the list.
:::

:::step{why="'S3-42' <> NULL is not known, so WHERE never sees true."}
No seat passes.
:::

:::answer
**0 rows instead of S3-42.** `LEFT JOIN … IS NULL` is not disturbed by the `NULL`.
:::

:::machine{#fig-ex-notin spec="sql-04-n-ex-notin" depth="quick"}
:::
::::

:::practice{id="nx-sql-04-03-q03" view="row" title="Which column to test?" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s09" view="row" depth="quick"}
:::

## ON or WHERE?

**Picture it:** `ON` is the matchmaker: it decides who fits whom. `WHERE` is the guard at the exit: it sends finished rows home.

- For an inner join the place makes no difference.
- For an outer join it does. A row that `LEFT JOIN` has saved still has to pass the guard.

:::machine{#fig-two spec="sql-04-w-two" depth="quick"}
:::

**Rule:** a condition on the **other** table belongs in `ON`. In `WHERE` it throws out the rows with `NULL`, and your `LEFT JOIN` has become an inner join.

::::example{#ex-place level="medium" title="All trains, with the fare in 3A" depth="quick"}
“Print every train, with its fare in class `3A` if it has one.” Where does `class = '3A'` go?

:::step{why="Is it about which trains are on the list, or about what stands beside them?"}
About what stands beside. The list is “every train”.
:::

:::step{why="So it helps to choose the partner."}
`ON f.train_no = t.train_no AND f.class = '3A'`
:::

:::step{why="Check with a train that has no 3A."}
29311 has only sleeper class. It finds no partner, and is kept with `NULL`.
:::

:::answer
**6 rows**, three of them with a fare: 1180, 1180 and 1490. In `WHERE`, only these 3 are left.
:::
::::

**Spot it:** there is a `LEFT JOIN`, and `WHERE` compares a column of the second table with a value.

:::trick{#trick-null title="Send one empty row through WHERE" depth="quick"}
Put `NULL` for every column of the second table into `WHERE`. Is the condition still true? If not, the join is an inner join in disguise.

- **Works when:** an exam asks if `LEFT JOIN` and `JOIN` give the same rows.
- **Fails when:** the test is `IS NULL`. That one wants the empty rows.
- **Example:** `WHERE e.marks > 50` with `NULL` is not true: disguised.
:::

::::example{#ex-left view="row" level="easy" title="A condition on the kept table" adds="in ON it does not filter the kept rows" depth="quick"}
`student s LEFT JOIN department d ON d.dept_id = s.dept_id AND s.year = 3`. Do you get only students of year 3?

:::step{why="ON can only refuse a partner. It cannot remove a row of the kept table."}
Asha is in year 2: no partner, but kept.
:::

:::answer
**No, all 8 students.** Only Nisha, Divya and Ravi have a building. To see year 3 only, write it in `WHERE`.
:::

:::machine{#fig-ex-left spec="sql-04-w-ex-left" depth="quick"}
:::
::::

::::example{#ex-chain view="row" level="medium" title="LEFT, and then a plain JOIN" adds="a later join can throw out saved rows, like WHERE" depth="quick"}
`department LEFT JOIN course … JOIN teacher t ON t.teacher_id = c.teacher_id`. Is Chemistry still there?

:::step{why="After the first join Chemistry has NULL in all columns of course."}
So `c.teacher_id` is `NULL`.
:::

:::step{why="The inner join wants a partner for it."}
There is none.
:::

:::answer
**No, 3 departments instead of 4.** After a `LEFT JOIN` go on with `LEFT JOIN`.
:::

:::machine{#fig-ex-chain spec="sql-04-w-ex-chain" depth="quick"}
:::
::::

::::example{#ex-or view="row" level="gate" title="OR IS NULL does not repair it" adds="a student with other courses is neither C1 nor NULL" depth="quick"}
Somebody saves the empty rows with `WHERE e.course_id = 'C1' OR e.course_id IS NULL`. Who is still missing?

:::step{why="Without C1 in ON, Omar is paired with C5."}
That row says C5: not C1, and not `NULL`.
:::

:::answer
**Omar and Kiran.** 6 rows instead of 8. The condition belongs in `ON`.
:::

:::machine{#fig-ex-or spec="sql-04-w-ex-or" depth="quick"}
:::
::::

:::practice{id="nx-sql-04-03-q04" view="row" title="LEFT JOIN or a plain JOIN?" depth="quick"}
:::
:::practice{id="nx-sql-04-03-q05" view="row" title="How many rows with NULL?" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s05" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s06" view="row" depth="quick"}
:::

## Zero in a count

**Picture it:** you count the coats on each hook. For an empty hook you write 0. But if you count **hooks**, the empty one gives 1.

- `GROUP BY` puts equal values together and gives one row for each group. It has a chapter of its own later.
- `count(*)` counts rows. `count(column)` passes over `NULL`.

:::machine{#fig-count spec="sql-04-z-count" depth="quick"}
:::

**Rule:** to count with zeros, keep the table of the groups with `LEFT JOIN`, and count the **key of the other table**.

::::example{#ex-zero level="medium" title="Bookings for each run" depth="quick"}
A run is one train on one day. Print every run with the number of its bookings. The train 29417 has none on 21 January.

:::step{why="Every run, so run is kept. Its key has two columns, so ON needs both."}
`run r LEFT JOIN booking b ON b.train_no = r.train_no AND b.day = r.day`
:::

:::step{why="One row for each run, so group by its whole key."}
`GROUP BY r.train_no, r.day`
:::

:::step{why="The group of 21 January has one row, and it is empty. Do not count the row, count the booking."}
`count(b.pnr)`
:::

:::answer
**8 rows:** 3, 1, 1, 3, 1, 2, 2 and **0**. With `count(*)` the last one says 1, for a train that nobody has booked.
:::
::::

**Spot it:** “for each”, “how many”, and somebody may have none.

:::trick{#trick-star title="LEFT JOIN and a star do not fit" depth="quick"}
See `LEFT JOIN` and `count(*)` with `GROUP BY` in one query, and look for a wrong 1.

- **Works when:** the count is of things in the second table.
- **Fails when:** the rows themselves are counted, as in “how many lines has the notice?”.
- **Example:** replace `count(*)` by `count(t.train_no)`.
:::

::::example{#ex-sum view="row" level="easy" title="The sum of nothing" adds="sum gives NULL, not 0, for an empty group" depth="quick"}
Elsa has never ordered. What does `sum(s.price)` print here?

:::step{why="Only NULL is in this group. sum passes over it and has nothing left."}
The sum of nothing is `NULL`.
:::

:::answer
**NULL.** `coalesce(sum(s.price), 0)` takes the first value that is not `NULL`, and prints 0.
:::

:::machine{#fig-ex-sum spec="sql-04-z-ex-sum" depth="quick"}
:::
::::

::::example{#ex-year view="row" level="medium" title="Count only the first year" adds="a filter in WHERE removes the zeros before anything is counted" depth="quick"}
Number of first year students in each department, with zeros.

:::step{why="WHERE runs before GROUP BY."}
`WHERE s.year = 1` leaves one row, Omar's. Three groups never exist.
:::

:::answer
**`AND s.year = 1` in `ON`:** 4 rows, ME with 1 and the others with 0. In `WHERE` it is 1 row.
:::

:::machine{#fig-ex-year spec="sql-04-z-ex-year" depth="quick"}
:::
::::

::::example{#ex-less view="row" level="gate" title="Fewer than two" adds="fewer than two includes none, and an inner join cannot count none" depth="quick"}
“Departments with fewer than 2 courses.” Somebody writes `JOIN course`, `GROUP BY` and `HAVING count(*) < 2`. (`HAVING` is a `WHERE` for groups.) What is missing?

:::step{why="The courses are: CS 3, EE 1, ME 2, CH 0."}
The question wants EE and CH.
:::

:::step{why="The inner join drops Chemistry before the count."}
A group that does not exist cannot have a small count.
:::

:::answer
**Chemistry.** Write `LEFT JOIN` and `HAVING count(c.course_id) < 2`. “Fewer than” and “at most” always include zero.
:::
::::

:::practice{id="nx-sql-04-03-q06" view="row" title="A star and a column" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-04-03-s08" view="row" depth="quick"}
:::

:::summary{#summary}
- `ON` draws the lines. `LEFT`, `RIGHT` and `FULL` say which rows without a line are kept.
- Put the table that must be complete first, and write `LEFT JOIN`.
- `FULL` = pairs + lonely left + lonely right.
- Who has none: `LEFT JOIN`, then `WHERE key IS NULL`.
- A condition on the other table belongs in `ON`. In `WHERE` it undoes the `LEFT JOIN`.
- After a `LEFT JOIN`, go on with `LEFT JOIN`.
- Count the key of the other table, not `*`, and the empty ones get 0.
:::
