---
id: insert-update-delete
subject: sql
chapter: making-and-changing-tables
title: "INSERT, UPDATE, DELETE, MERGE"
order: 4
prerequisites: [foreign-keys]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table and message comes from PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, chapter 6 (Data Manipulation) and the pages INSERT, UPDATE, DELETE and MERGE."
updated: "2026-12-29"
---

17:55, five minutes before closing. The fare of train 29101 goes up to 560. Somebody types `UPDATE fare SET amount = 560`, presses Enter, and reads `UPDATE 7`.

Seven? There was one fare to change. Now **every** train costs 560, and the old fares are gone.

:::why{#why}
- **The problem:** Tables change all day: new bookings, new fares, cancelled trains. Exactly the right rows must change, and no other.
- **The obvious way:** Look for the row, read it into a program, change it, write it back. Row by row.
- **Where it hurts:** A thousand rows need a thousand trips. And while the program thinks, somebody else changes the same row.
- **The idea:** Describe **which** rows and **what** becomes of them, in one sentence. The database does it in one go.
:::

:::terms{#terms}
- **INSERT:** New rows come in.
- **UPDATE … SET:** Cells of rows that are there get new values.
- **DELETE:** Whole rows go. The table itself stays.
- **WHERE:** Chooses the rows, as in a `SELECT`. Without it, **all** rows are meant.
- **Upsert:** Insert the row, or update it if its key is there. In PostgreSQL: `ON CONFLICT`.
- **MERGE:** Lay one table onto another, and say what happens to partners and to rows without one.
:::

## One line too few

:::machine{#fig-none spec="sql-09-d-none" depth="quick"}
:::

- Both statements are correct SQL. The database cannot know which one you meant.
- So the check has to come **before**: look at the rows first.

## By hand: look, then change

1. Write a `SELECT` with your `WHERE`. Are these the right rows, and how many?
2. Put the new value beside the old one: `SELECT amount, amount + 20`.
3. Now turn it into the `UPDATE` or `DELETE`, with the **same** `WHERE`.
4. Compare the number behind `UPDATE` with the number of rows from step 1.
5. If it matters, write `BEGIN` before it. Then `ROLLBACK` takes it back.

`RETURNING` shows the changed rows at once. Run it, then take the `WHERE` away and look at the result again.

:::sql{#sql-look db="railway" title="One fare goes up by 20" guess="How many rows come back?"}
```sql
UPDATE fare
SET amount = amount + 20
WHERE train_no = 29101
RETURNING train_no, class, amount;
```
:::

:::intuition{#picture title="Keep this picture" depth="quick"}
A photo of the table is taken when the statement starts. Every question of the statement is answered from this photo. The changes are written to a new page, and at the end the page is turned.
:::

:::world{#world}
- **A shop:** The order comes in with `INSERT`, the stock goes down with `UPDATE`.
- **A counter:** “Seen 1,204 times”: an upsert for every visit.
- **Every night:** The new price list is laid onto the old one with `MERGE`.
- **When not to use it:** To empty a whole table, `TRUNCATE` is much faster than `DELETE`. And what the law wants kept is not deleted: a column `cancelled_at` marks it.
:::

## INSERT: from values, and from a query

**Picture it:** a baker makes tomorrow's dough with a piece of today's. New rows can be made out of rows that are there.

:::machine{#fig-insert spec="sql-09-d-insert" depth="quick"}
:::

**Rule:** `INSERT INTO t (columns) VALUES (…)` or `INSERT INTO t (columns) SELECT …`. The `SELECT` reads the table **as it was before** the statement.

- Values go to the columns in the order of **your** list.
- A column you do not name gets its default, or `NULL` when it has none.

::::example{#ex-insert-walk level="medium" title="Three times the same statement" depth="quick"}
`t(x, y)` holds (1, 4). Three times: `INSERT INTO t SELECT max(x) + 1, max(y) + max(x) FROM t`. What are the rows?

:::step{why="Take both maxima from the old table."}
1 and 4, so the new row is (2, 5).
:::

:::step{why="Take them again: they are others now."}
2 and 5 give (3, 7). Then 3 and 7 give (4, 10).
:::

:::answer
**(1, 4), (2, 5), (3, 7), (4, 10).**
:::
::::

**Spot it:** a statement that is repeated many times, with `max(…)` in it, and then one row is asked for.

:::trick{#trick-three title="Three rows, then the rule" depth="quick"}
Never play 100 inserts through. Write three or four rows, compare the numbers with 2, 4, 8, 16 or with 1, 2, 3, 4, and put the wanted x into the rule.

- **Works when:** the new row is made from the last row only.
- **Fails when:** you count the inserts in place of x. The first row was there before, so after 6 inserts x is 7.
- **Example:** 3, 5, 9, 17 is $2^x + 1$. For x = 10 it is 1025.
:::

::::example{#ex-names view="row" level="easy" title="Columns that are not named" adds="defaults, and NULL written by hand" depth="quick"}
`city text DEFAULT 'Delhi'`. What is in `city` after `INSERT INTO p (name) VALUES ('Asha')`, and after `INSERT INTO p (name, city) VALUES ('Meera', NULL)`?

:::step{why="A default is used only when the column is not named."}
In the second case you named it, and wrote `NULL`.
:::

:::answer
**Delhi, and `NULL`.**
:::

:::machine{#fig-ex-names spec="sql-09-d-ex-names" depth="quick"}
:::
::::

::::example{#ex-copy view="row" level="medium" title="A table poured into itself" adds="the SELECT sees the old table" depth="quick"}
`t` has no key and holds 2 rows. What does `INSERT INTO t SELECT * FROM t` do? Does it ever end?

:::step{why="The SELECT reads the table as it was at the start."}
2 rows are read, 2 rows come in.
:::

:::answer
**It doubles the table and ends.** Run twice, there are 8 rows.
:::

:::machine{#fig-ex-copy spec="sql-09-d-ex-copy" depth="quick"}
:::
::::

::::example{#ex-same-max view="row" level="gate" title="Two rows with the same number" adds="one statement has one photo" depth="quick"}
`t(n)` holds 5. What is in it after `INSERT INTO t VALUES ((SELECT max(n) + 1 FROM t)), ((SELECT max(n) + 1 FROM t))`?

:::step{why="Both subqueries belong to one statement."}
Both see only the 5, so both give 6.
:::

:::answer
**5, 6, 6.** As two statements it would be 5, 6, 7. That is why numbers for new rows come from an identity column, and not from `max`.
:::
::::

:::pyq{id="cse-2011-cs-32" view="row" title="128 inserts, and x = 7" tests="fig-insert" depth="quick"}
:::
:::practice{id="nx-sql-09-04-q01" view="row" title="Ten times the same insert" depth="quick"}
:::
:::practice{id="nx-sql-09-04-q02" view="row" title="Five times poured into itself" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s02" view="row" depth="quick"}
:::

## UPDATE reads the old row

**Picture it:** two people swap seats on a signal. Both look first where the other one sits, and then both move at once.

:::machine{#fig-update spec="sql-09-d-update" depth="quick"}
:::

**Rule:** every right side of `SET`, and every subquery, sees the values from **before the statement**. The order of the assignments does not matter. The **next statement** sees the new values.

::::example{#ex-update-walk level="medium" title="Three assignments" depth="quick"}
A row has a = 5, b = 2. What is in it after `UPDATE t SET a = a + b, b = a - b`?

:::step{why="Read both from the old row."}
a + b = 7 and a − b = 3.
:::

:::step{why="Then write both."}
a = 7, b = 3.
:::

:::answer
**7 and 3.** In a program, line after line, b would be 7 − 2 = 5.
:::
::::

**Spot it:** the same column on the left and on the right of `SET`, or two `UPDATE`s one after another.

:::trick{#trick-old title="Write old and new side by side" depth="quick"}
Copy the row and call it “old”. Fill in the new row only from the old one.

- **Works when:** everything stands in **one** statement.
- **Fails when:** there are two statements. Then the first result is the old row of the second.
- **Example:** old (5, 2), `SET a = b, b = a`: new (2, 5).
:::

::::example{#ex-case view="row" level="easy" title="Two rises in one statement" adds="CASE gives each row its own value" depth="quick"}
Pays: 300, 450, 700. Under 500 there is a rise of 200, for the others 50. One `UPDATE` with `CASE`: what comes out?

:::step{why="CASE looks at the old pay, once."}
500, 650, 750.
:::

:::answer
**500, 650, 750.** Nobody gets two rises.
:::

:::machine{#fig-ex-case spec="sql-09-d-ex-case" depth="quick"}
:::
::::

::::example{#ex-twice view="row" level="medium" title="The same in two statements" adds="the second statement sees the new values" depth="quick"}
Now with two statements: first `pay + 200` for all under 500, then `pay + 50` for all with 500 or more. What comes out?

:::step{why="After the first statement: 500, 650, 700."}
All of them pass the second test.
:::

:::answer
**550, 700, 750.** Two people got both rises.
:::

:::machine{#fig-ex-twice spec="sql-09-d-ex-twice" depth="quick"}
:::
::::

::::example{#ex-avg view="row" level="gate" title="Below the average" adds="a subquery on the table that is changed" depth="quick"}
Pays: 100, 200, 600. `UPDATE emp SET pay = pay * 2 WHERE pay < (SELECT avg(pay) FROM emp)`. What is the new average?

:::step{why="The average comes from the old table: 900 / 3 = 300."}
It is not worked out again after each row.
:::

:::step{why="100 and 200 are below 300."}
They become 200 and 400.
:::

:::answer
**(200 + 400 + 600) / 3 = 400.**
:::
::::

:::practice{id="nx-sql-09-04-q03" view="row" title="Round in a circle" depth="quick"}
:::
:::practice{id="nx-sql-09-04-q04" view="row" title="Twice below the average" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s03" view="row" depth="quick"}
:::

## Change one table, ask another

**Picture it:** you go through your own address book with a list of closed offices beside it. You write only in your book. The list is for looking.

:::machine{#fig-other spec="sql-09-d-other" depth="quick"}
:::

**Rule:** `UPDATE t SET … FROM other WHERE bridge` and `DELETE FROM t USING other WHERE bridge`. Without the bridge every row pairs with every row.

`FROM` and `USING` are PostgreSQL. With `WHERE key IN (SELECT …)` or `EXISTS` the same works in every database.

::::example{#ex-other-walk level="medium" title="From words to the statement" depth="quick"}
“Delete the payments of all cancelled bookings.” `payment(pay_id, pnr)`, `booking(pnr, status)`.

:::step{why="Which table loses rows? Only this one stands behind DELETE FROM."}
`payment`.
:::

:::step{why="Which table knows the reason?"}
`booking`, with `status = 'CAN'`.
:::

:::step{why="What joins them?"}
`pnr`.
:::

:::answer
**`DELETE FROM payment WHERE pnr IN (SELECT pnr FROM booking WHERE status = 'CAN')`**
:::
::::

**Spot it:** “change … **of all** …”, and the reason stands in another table.

:::trick{#trick-select title="SELECT first, then exchange the head" depth="quick"}
Write `SELECT t.* FROM t WHERE …` until exactly the right rows are there. Then put `DELETE FROM t` in place of the first line.

- **Works when:** the condition uses `IN`, `EXISTS` or columns of `t` alone.
- **Fails when:** the `SELECT` was a join. A row with two partners comes twice there, but it is deleted once, and updated once.
- **Example:** 3 rows in the `SELECT`, `DELETE 3` in the answer: right.
:::

::::example{#ex-bridge view="row" level="easy" title="FROM without a bridge" adds="a missing join condition in an UPDATE" depth="quick"}
`UPDATE b SET status = 'CAN' FROM train t WHERE t.start = 'NDLS'`. Which bookings are cancelled?

:::step{why="Nothing ties a booking to its own train."}
Every booking finds a train from `NDLS`.
:::

:::answer
**All of them.** `t.no = b.train` is missing.
:::

:::machine{#fig-ex-bridge spec="sql-09-d-ex-bridge" depth="quick"}
:::
::::

::::example{#ex-lost view="row" level="medium" title="Prices that disappear" adds="no row in a subquery writes NULL" depth="quick"}
Only item 2 has a new price in `sale`. What happens to items 1 and 3 with `UPDATE item SET price = (SELECT s.price FROM sale s WHERE s.id = item.id)`?

:::step{why="The UPDATE has no WHERE of its own, so all items are written."}
For 1 and 3 the subquery finds no row, and no row is `NULL`.
:::

:::answer
**Their prices become `NULL`.** Use `FROM`, or add `WHERE EXISTS (…)`.
:::

:::machine{#fig-ex-lost spec="sql-09-d-ex-lost" depth="quick"}
:::
::::

::::example{#ex-not-in view="row" level="gate" title="Nothing is deleted" adds="NOT IN with a NULL in a DELETE" depth="quick"}
`team(id)` holds 1, 2, 3. `player(name, team)` holds (Asha, 1) and (Ravi, NULL). `DELETE FROM team WHERE id NOT IN (SELECT team FROM player)` should delete the empty teams. How many go?

:::step{why="The list is (1, NULL)."}
For 1 the test is false. For 2 and 3 it is unknown, because `NULL` could be 2 or 3.
:::

:::step{why="DELETE takes only what is true."}
Nothing is.
:::

:::answer
**0 rows.** With `NOT EXISTS` it would be 2.
:::
::::

:::practice{id="nx-sql-09-04-q05" view="row" title="Two deletes with NOT IN" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s05" view="row" depth="quick"}
:::

## Insert, or update if it is there

**Picture it:** a guest book at a door. Is your name in it? Then make one more stroke behind it. Is it not? Then write it down.

:::machine{#fig-upsert spec="sql-09-d-upsert" depth="quick"}
:::

**Rule:** `INSERT … ON CONFLICT (key) DO UPDATE SET …`. The key is free: the row goes in. The key is taken: the second half runs on the row that is there.

- `t.n` is the value in the table, `EXCLUDED.n` the one that wanted in.
- The columns in the bracket need a `PRIMARY KEY` or `UNIQUE`.
- `MERGE` can do more: it has a branch for partners, one for rows without a partner, and it can delete. It is standard SQL. MySQL writes `ON DUPLICATE KEY UPDATE`.

::::example{#ex-upsert-walk level="medium" title="Three visitors" depth="quick"}
`seen(day, n)` holds (Mon, 4). The upsert of the figure runs for Mon, Tue and Mon. What is in the table?

:::step{why="Mon is there."}
4 becomes 5.
:::

:::step{why="Tue is not there."}
(Tue, 1) goes in.
:::

:::step{why="Mon is there."}
5 becomes 6.
:::

:::answer
**(Mon, 6), (Tue, 1).**
:::
::::

**Spot it:** “add it, or change it if it exists already”, “count one more”, “bring the list up to date”.

:::trick{#trick-key title="First ask: is the key there?" depth="quick"}
Go through the new rows one by one. Key free: copy the row. Key taken: forget the `INSERT` and do only the `SET`.

- **Works when:** each key comes once among the new rows.
- **Fails when:** one statement brings the same key twice. PostgreSQL refuses to change one row a second time.
- **Example:** Stock (pen, 9), new (pen, 20) and (ink, 5): pen 29, ink 5.
:::

::::example{#ex-nothing view="row" level="easy" title="Take what is new" adds="DO NOTHING" depth="quick"}
`mail` holds asha@x since May. A list with asha@x and ravi@x arrives, both with June, and `ON CONFLICT DO NOTHING`. What stands there?

:::step{why="Asha's key is taken: nothing happens to her row."}
She keeps May.
:::

:::answer
**asha@x with May, ravi@x with June.** Without the last line, both would be refused.
:::

:::machine{#fig-ex-nothing spec="sql-09-d-ex-nothing" depth="quick"}
:::
::::

::::example{#ex-excluded view="row" level="medium" title="Old and new in one line" adds="EXCLUDED is the row that wanted in" depth="quick"}
Stock: 9 pens. The truck brings 20. What does `SET n = EXCLUDED.n` give, and what `SET n = stock.n + EXCLUDED.n`?

:::step{why="EXCLUDED.n is 20, stock.n is 9."}
The first one forgets the shelf.
:::

:::answer
**20, and 29.**
:::

:::machine{#fig-ex-excluded spec="sql-09-d-ex-excluded" depth="quick"}
:::
::::

::::example{#ex-merge view="row" level="gate" title="MERGE: three ways out" adds="branches are tried from the top" depth="quick"}
Stock: lamp 4, pen 9, tape 2. The truck: ink 5, pen 20, tape −2. The branches: sum 0, delete; partner, add; no partner, insert.

:::step{why="Partners first: pen 29. Tape gives 0, and the branch for 0 stands on top."}
Tape is deleted.
:::

:::step{why="Rows of the truck without a partner."}
Ink goes in. The lamp is not in the truck, so nothing asks for it.
:::

:::answer
**ink 5, lamp 4, pen 29.**
:::

:::machine{#fig-ex-merge spec="sql-09-d-ex-merge" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-04-q06" view="row" title="EXCLUDED minus the old one" depth="quick"}
:::
:::solve{id="nx-sql-09-04-s06" view="row" depth="quick"}
:::

:::summary{#summary}
- Without `WHERE`, all rows are meant. Look with `SELECT` first, then change.
- One statement reads the old table only. The next one reads the new table.
- So `SET a = b, b = a` swaps, and `INSERT … SELECT` from itself ends.
- Not named: the default. Written `NULL`: `NULL`.
- With a second table you need the bridge, as in every join.
- A subquery without a row writes `NULL`. `DELETE` takes only what is true.
- Key free: insert. Key taken: `ON CONFLICT … DO UPDATE`, with `EXCLUDED` for the new row.
:::
