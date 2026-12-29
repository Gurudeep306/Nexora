---
id: foreign-keys
subject: sql
chapter: making-and-changing-tables
title: "Foreign keys and what a delete does"
order: 3
prerequisites: [constraints]
pyq_topics: [db/sql]
est_minutes: 50
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, message and refusal comes from PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, section 5.5.5 (Foreign Keys) and the pages CREATE TABLE and SET CONSTRAINTS."
updated: "2026-12-29"
---

The night train is cancelled, and the office wants to call everybody who has booked. Booking 4121 belongs to passenger **42**. The clerk looks for number 42. There is no such passenger, and there never was.

Next line: booking 4108, passenger 5. That was Divya. She closed her account last week, and somebody deleted her row.

Both bookings are paid. Nobody can be called.

:::why{#why}
- **The problem:** A number in one table should lead to a row in another. Nothing makes sure that the row is there.
- **The obvious way:** Look it up before every `INSERT`, and before every `DELETE` too.
- **Where it hurts:** Every program has to remember it, on both sides. And between the look and the write, somebody else can delete the row.
- **The idea:** Tell the database that this column **points** to that table. Then it checks both ends, always.
:::

:::terms{#terms}
- **Foreign key:** A column whose values must be found in the key of another table. Written `REFERENCES passenger`.
- **Child:** The table that points, here `booking`.
- **Parent:** The table that is pointed at, here `passenger`.
- **Orphan:** A child row whose parent is not there. A foreign key never lets one in.
- **CASCADE:** The change runs on along the arrow, from the parent to its children.
- **Referential integrity:** The exam's name for all this: every arrow ends at a row.
:::

## A number that leads nowhere

:::machine{#fig-none spec="sql-09-f-none" depth="quick"}
:::

- An arrow can break at **two** ends: a wrong number comes in, or the right row goes away.
- `NOT NULL` and `CHECK` cannot help. They see one row of one table.

## By hand, both ends

1. Draw an arrow from the column to the key it points at.
2. A row of the **child** comes or changes: does its arrow end at a row? If not, it is refused. `NULL` has no arrow, so it is fine.
3. A row of the **parent** goes, or its key changes: does an arrow end here? If yes, the rule of the arrow decides.
4. New parents and deleted children are never a problem.

Try to delete Divya from the train bookings. Then try passenger 8, who has booked nothing.

:::sql{#sql-divya db="railway" title="Divya has bookings" expect="error"}
```sql
DELETE FROM passenger
WHERE pid = 5;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
Climbers on one rope. The child hangs on the parent. A new climber must tie the rope to somebody who is there. And nobody who holds others may simply walk away.
:::

:::world{#world}
- **Orders:** Every line of an order points to its order. Delete the order, and its lines go: `CASCADE`.
- **Staff:** A project points to its leader. The leader leaves, the project stays: `SET NULL`.
- **Money:** An account with payments cannot be deleted at all: no rule, or `RESTRICT`.
- **When not to use it:** When the two tables stand on different servers. The database cannot follow an arrow there, so the programs must do it.
:::

## Which change is refused?

**Picture it:** a parcel needs an address that exists. And a house cannot be pulled down while parcels are on their way to it.

:::machine{#fig-enter spec="sql-09-f-enter" depth="quick"}
:::

**Rule:** the database looks at the arrows only when one of them could break:

| Change | in the child (`booking`) | in the parent (`passenger`) |
|---|---|---|
| `INSERT` | **checked** | always fine |
| `UPDATE` | **checked** | **checked**, if the key changes |
| `DELETE` | always fine | **checked** |

The arrow must end at **one** row. So the columns it points at are a primary key or `UNIQUE`, and there are as many as on the other side.

::::example{#ex-walk level="medium" title="Five changes, one arrow" depth="quick"}
`p(id)` holds 1 and 2. `c(id, p REFERENCES p)` holds `(10, 1)`. Take each change alone. Which are refused: a new child `(11, 3)`, a new child `(12, NULL)`, a new parent 3, deleting parent 2, deleting parent 1?

:::step{why="New children: follow the arrow."}
3 is not there: refused. `NULL` has no arrow: fine.
:::

:::step{why="A new parent disturbs nobody."}
Fine.
:::

:::step{why="A parent goes: who points at it?"}
Nobody points at 2: fine. Child 10 points at 1: refused.
:::

:::answer
**The child `(11, 3)` and the deletion of parent 1.**
:::
::::

**Spot it:** `REFERENCES` or `FOREIGN KEY` in a table definition, and the question which `INSERT` or `DELETE` fails. Or: “is this definition valid?”

:::trick{#trick-ends title="Child in, parent out" depth="quick"}
Only two moves are dangerous: a child comes **in**, a parent goes **out**. An `UPDATE` is both: the old value goes out, the new one comes in.

- **Works when:** you know who is the child. It is the table that holds the word `REFERENCES`.
- **Fails when:** a table points at itself. Then every row can be both, and you check both moves.
- **Example:** New booking: check. Deleted booking: never mind.
:::

:::trick{#trick-unique title="Count the columns, look for the key" depth="quick"}
A valid foreign key has two things: as many columns on both sides, and a `PRIMARY KEY` or `UNIQUE` on exactly the columns pointed at.

- **Works when:** the columns are named. With `REFERENCES r` alone, take the whole primary key of `r`.
- **Fails when:** you take a **part** of a key for a key. It can repeat.
- **Example:** The key is `(a, b)`: `FOREIGN KEY (a) REFERENCES r` is an error.
:::

::::example{#ex-order view="row" level="easy" title="Which one goes first?" adds="the order of two deletes" depth="quick"}
Everything about Divya shall be deleted: her row in `passenger` and her two bookings. In which order?

:::step{why="A parent goes only when no arrow ends at it."}
So the children go first.
:::

:::answer
**First `booking`, then `passenger`.** For an `INSERT` it is the other way round: the parent first.
:::

:::machine{#fig-ex-order spec="sql-09-f-ex-order" depth="quick"}
:::
::::

::::example{#ex-move view="row" level="medium" title="Changing the number" adds="UPDATE on both sides" depth="quick"}
Three updates: booking 4110 gets passenger 1, booking 4101 gets passenger 7, and passenger 5 gets the new number 9. Which are refused?

:::step{why="The first two move an arrow."}
1 exists, 7 does not.
:::

:::step{why="The third moves the end of an arrow away."}
Booking 4108 still points at 5.
:::

:::answer
**The second and the third.**
:::

:::machine{#fig-ex-move spec="sql-09-f-ex-move" depth="quick"}
:::
::::

::::example{#ex-pair view="row" level="gate" title="An arrow of two columns" adds="a pair must be found in one row" depth="quick"}
`(train_no, seat_no)` references `seat`, which holds `(29101, 'C1-12')` and `(29205, 'B2-17')`. Which go in: `(29101, 'B2-17')`, `(77777, NULL)`?

:::step{why="The pair must stand in one row."}
Both values are there, but not together: refused.
:::

:::step{why="As soon as one part is NULL, nothing is looked up."}
Even train 77777 goes in.
:::

:::answer
**Only `(77777, NULL)`.** To stop it, `train_no` needs a foreign key of its own.
:::

:::machine{#fig-ex-pair spec="sql-09-f-ex-pair" depth="quick"}
:::
::::

:::pyq{id="cse-2014-1-cs-22" view="row" title="CHECK in place of a foreign key?" tests="ex-pair" depth="quick"}
:::
:::pyq{id="it-2004-it-78" view="row" title="NULL on both ends" tests="ex-move" depth="quick"}
:::
:::practice{id="nx-sql-09-03-q01" view="row" title="Which statements can be refused?" depth="quick"}
:::
:::practice{id="nx-sql-09-03-q02" view="row" title="Five statements, two tables" depth="quick"}
:::
:::practice{id="nx-sql-09-03-q03" view="row" title="A valid arrow" depth="quick"}
:::
:::solve{id="nx-sql-09-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-03-s02" view="row" depth="quick"}
:::

## CASCADE, SET NULL, or no

**Picture it:** a tenant leaves a flat. Does the furniture go too? Does it stay without an owner? Or may nobody leave while furniture is inside?

:::machine{#fig-rules spec="sql-09-f-rules" depth="quick"}
:::

**Rule:** the child says what happens when its parent goes. The words stand behind `REFERENCES`:

| Rule | The children |
|---|---|
| nothing, or `NO ACTION` | hold the parent: the delete is refused |
| `RESTRICT` | the same, asked at once and never later |
| `ON DELETE CASCADE` | are deleted too, and their own children are asked next |
| `ON DELETE SET NULL` | stay, and their column becomes `NULL` |
| `ON DELETE SET DEFAULT` | stay, and get the default value |

`ON UPDATE` has the same words, for a parent whose **key** changes.

::::example{#ex-rules-walk level="medium" title="Which rows are left?" depth="quick"}
`d` holds 1 and 2. `e(id, d)` holds `(10, 1)`, `(11, 1)`, `(12, 2)`. `f(id, e)` holds `(100, 10)` and `(101, 12)`. `e.d` says `CASCADE`, `f.e` says `SET NULL`. Now row 1 of `d` is deleted.

:::step{why="First wave: who points at row 1 of d?"}
10 and 11 are deleted.
:::

:::step{why="Second wave: who points at 10 or 11?"}
100 points at 10. It stays, as `(100, NULL)`.
:::

:::answer
**`d`: 2. `e`: 12. `f`: (100, NULL) and (101, 12).** Three rows are deleted, one is changed.
:::
::::

**Spot it:** `ON DELETE …` in a table definition, and “which rows must also be deleted?” or “how many rows are left?”.

:::trick{#trick-waves title="Work in waves, backwards" depth="quick"}
Write down the deleted row. Look for its number in the **foreign key** column of the children, and write those rows down. Repeat with them until nothing new comes.

- **Works when:** you search with the key of the row just deleted, in the column that points.
- **Fails when:** you search in the wrong direction. The parent of a deleted row is never touched.
- **Example:** Rows (key, points at): (2, 4), (3, 4), (5, 2). Delete 4: 2 and 3 go, then 5.
:::

::::example{#ex-update view="row" level="easy" title="A train gets a new number" adds="ON UPDATE and ON DELETE are two rules" depth="quick"}
`fare.no` references `train` with `ON UPDATE CASCADE`. Train 29101 becomes 22901. Then somebody deletes train 22901.

:::step{why="The key changes, and there is a rule for it."}
The fare follows by itself.
:::

:::step{why="Nothing is said about deleting: NO ACTION."}
The fare holds the train.
:::

:::answer
**The update works, the delete is refused.**
:::

:::machine{#fig-ex-update spec="sql-09-f-ex-update" depth="quick"}
:::
::::

::::example{#ex-mixed view="row" level="medium" title="A wave that hits a wall" adds="one arrow without a rule stops everything" depth="quick"}
`b.a` says `CASCADE`, `c.b` says nothing. Row 1 of `a` has a child in `b`, and that one has a child in `c`. What does `DELETE FROM a WHERE id = 1` do?

:::step{why="The wave wants to take the row of b."}
But the row of `c` holds it.
:::

:::answer
**Nothing at all.** The whole statement is refused. Row 2 has no grandchild, and there it works.
:::

:::machine{#fig-ex-mixed spec="sql-09-f-ex-mixed" depth="quick"}
:::
::::

::::example{#ex-null-key view="row" level="gate" title="SET NULL that cannot work" adds="SET NULL against NOT NULL" depth="quick"}
`item(order_id REFERENCES orders ON DELETE SET NULL, line, PRIMARY KEY (order_id, line))`. PostgreSQL accepts the definition. What happens when an order with 3 lines is deleted?

:::step{why="SET NULL is an UPDATE of the children."}
`order_id` would become `NULL` three times.
:::

:::step{why="order_id is a part of the primary key."}
There `NULL` is refused.
:::

:::answer
**An error, and nothing is deleted.** Here `CASCADE` is the right rule: a line without its order means nothing.
:::
::::

:::practice{id="nx-sql-09-03-q04" view="row" title="Two waves" depth="quick"}
:::
:::practice{id="nx-sql-09-03-q05" view="row" title="The rule that never works" depth="quick"}
:::
:::solve{id="nx-sql-09-03-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-03-s04" view="row" depth="quick"}
:::

## Tables that point at each other

**Picture it:** two people sign a contract, and each will sign only after the other. One of the signatures has to be allowed to wait.

:::machine{#fig-ring spec="sql-09-f-ring" depth="quick"}
:::

**Rule:** a foreign key is asked at the **end of the statement**. If it is `DEFERRABLE` and deferred, it is asked at `COMMIT`.

- Rows that need each other come in **one** `INSERT`.
- Or: first a row with `NULL`, then the other one, then an `UPDATE`.
- Or, inside a transaction: `SET CONSTRAINTS ALL DEFERRED`.

::::example{#ex-ring-walk level="medium" title="Chicken and egg" depth="quick"}
`dept(id, head REFERENCES emp)` and `emp(id, dept REFERENCES dept)`. Both columns are `NOT NULL`, and nothing is deferrable. How does the first department get in, with one plain `INSERT` after the other?

:::step{why="Try the department first."}
Its head is not there yet: refused.
:::

:::step{why="Try the head first."}
The department is not there yet: refused.
:::

:::step{why="Two tables need two INSERTs, so the end of the statement comes too early."}
The question has to wait until `COMMIT`.
:::

:::answer
**It does not, until one of the keys is `DEFERRABLE`** (or one of the columns may be `NULL`).
:::
::::

**Spot it:** a table that references itself (boss, return train, answer to a message), or two tables with arrows in both directions.

:::trick{#trick-end title="Look at the end, not in between" depth="quick"}
For a foreign key, run the whole statement in your head first. Then ask once: does every arrow end at a row?

- **Works when:** it is a foreign key, and one statement changes several rows.
- **Fails when:** the rule is `RESTRICT`, or a plain `UNIQUE`: PostgreSQL asks those row by row.
- **Example:** `DELETE FROM train` empties a table whose rows all point at each other.
:::

::::example{#ex-null-first view="row" level="easy" title="The first message of a chat" adds="NULL is the end of a chain" depth="quick"}
`msg(id, answer_to REFERENCES msg)`. The table is empty. Can any row go in?

:::step{why="A number would have to exist already."}
The new row could only name itself.
:::

:::step{why="NULL has no arrow."}
The first message answers nothing.
:::

:::answer
**Yes, with `answer_to = NULL`.** That is why a column that points to its own table is hardly ever `NOT NULL`.
:::
::::

::::example{#ex-drop view="row" level="medium" title="Two that hold each other" adds="cutting an arrow before the delete" depth="quick"}
Trains 29101 and 29102 name each other. Only 29101 shall go. How?

:::step{why="29102 points at it, so the delete is refused."}
Its arrow has to go first.
:::

:::answer
**Set `back` of 29102 to `NULL`, then delete 29101.**
:::

:::machine{#fig-ex-drop spec="sql-09-f-ex-drop" depth="quick"}
:::
::::

::::example{#ex-tree view="row" level="gate" title="The boss goes" adds="CASCADE inside one table" depth="quick"}
`emp(id, boss)` with `CASCADE` holds (1, –), (2, 1), (3, 1), (4, 2), (5, 2), (6, 4), (7, 3). How many rows are left after `DELETE … WHERE id = 2`?

:::step{why="Who has boss 2? Then: who has boss 4 or 5?"}
4 and 5. Then 6.
:::

:::answer
**3 rows: 1, 3 and 7.** The whole branch under 2 is gone.
:::

:::machine{#fig-ex-tree spec="sql-09-f-ex-tree" depth="quick"}
:::
::::

:::pyq{id="cse-2005-cs-76" view="row" title="A wave in one table" tests="ex-tree" depth="quick"}
:::
:::pyq{id="cse-2001-a-50" view="row" title="Greater than or equal" tests="trick-waves" depth="quick"}
:::
:::practice{id="nx-sql-09-03-q06" view="row" title="A branch of the tree" depth="quick"}
:::
:::solve{id="nx-sql-09-03-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- `REFERENCES` makes a column point to a key. Every arrow ends at a row, or is `NULL`.
- Checked are: a child that comes in, and a parent that goes out.
- The columns pointed at are unique **together**, and equally many.
- Without a word the parent is held. `CASCADE` deletes the children, `SET NULL` cuts the arrow.
- Work in waves: from the deleted row to those who point at it.
- One wall on the way, and nothing is deleted.
- It is asked at the end of the statement, or at `COMMIT` when deferred.
:::
