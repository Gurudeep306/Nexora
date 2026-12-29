---
id: views
subject: sql
chapter: making-and-changing-tables
title: "Views: a query with a name"
order: 5
prerequisites: [create-table, group-by]
pyq_topics: [db/sql]
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and figures. Every table, message and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual, the pages CREATE VIEW, CREATE MATERIALIZED VIEW and REFRESH MATERIALIZED VIEW, and the MySQL 8.4, SQL Server and Oracle manuals for their views."
updated: "2026-12-29"
---

“How many bookings are open?” Delhi reports 12, Mumbai reports 10. Both asked the same table on the same morning, and both queries are correct SQL.

The word “open” was never written down. Each office put its own condition into its own query. Next month there will be a third report with a third number.

:::why{#why}
- **The problem:** One question is asked in twenty programs.
- **The obvious way:** Copy the query into each of them.
- **Where it hurts:** The meaning changes, 19 copies are corrected, one is forgotten. From then on two reports disagree, and nobody knows which one is right.
- **The idea:** Store the **query** in the database, under a name. Everybody asks the name. This is a **view**.
:::

:::terms{#terms}
- **View:** A query stored under a name. It is used like a table.
- **Base table:** The table a view reads from.
- **Updatable view:** A view through which rows of the base table can be written.
- **Check option:** The rule that nobody writes a row through the view that the view would not show.
- **Materialized view:** A view that also stores its rows.
- **REFRESH:** Work out the stored rows again.
:::

## One question, two answers

:::machine{#fig-v-offices spec="sql-09-v-offices" depth="quick"}
:::

- Nobody made a mistake in SQL. The mistake is that the condition stands in two places.
- A view has one place for it.

## By hand: the name and its query

1. Write the query and look at its rows.
2. Put `CREATE VIEW name AS` before it.
3. Whenever the name stands in a query, think of the stored query in brackets.

Run it. Then change `'WL'` to `'CNF'`.

:::sql{#sql-first db="railway" title="The waiting list as a view" guess="How many people wait?"}
```sql
CREATE VIEW waiting AS
SELECT pnr, pid, train_no
FROM booking
WHERE status = 'WL';

SELECT w.pnr, p.name
FROM waiting w
JOIN passenger p ON p.pid = w.pid
ORDER BY w.pnr;
```
:::

:::world{#world}
- **Rights:** A clerk gets the right to read the view, but not the table. The view leaves out the phone numbers.
- **Reports:** “Active customer” means the same in every report of a company.
- **Changing tables:** A table is split into two. A view with the old name keeps old programs running.
- **When not to:** Do not build views on views on views. Nobody can see any more how much work a short query does.
:::

## A view opens into its query

**Picture it:** a contact in your phone. You press “Mum”, and the phone dials the number that is stored. When she gets a new number you change it once.

:::machine{#fig-v-open spec="sql-09-v-open" depth="quick"}
:::

**Rule:** `CREATE VIEW v AS query` stores the text, not the rows. `FROM v` means `FROM (query) v`.

- The answer always comes from the tables as they are **now**.
- A view is not faster than its query. It is the same query.
- `CREATE OR REPLACE VIEW` changes it, `DROP VIEW` removes it. No row is lost.

::::example{#ex-v-on-view level="medium" title="A view on a view" depth="quick"}
`fare` holds 310, 540, 1180 and 2150. `a` is “below 2000”, `b` is “from `a`, above 500”. How many rows has `b`? Then 2150 becomes 1900. And now?

:::step{why="Open b, then open a inside it."}
`amount < 2000 AND amount > 500`: 540 and 1180.
:::

:::step{why="No view was touched, only the table."}
1900 fits both conditions.
:::

:::answer
**2 rows, then 3.**
:::
::::

**Spot it:** a question that defines a view, changes the table, and then asks the view.

:::trick{#trick-brackets title="Write the brackets" depth="quick"}
Cross out the name and write its query there, in brackets. Repeat until only tables are left. Then use the rows of the **last** moment.

- **Works when:** the view is an ordinary one.
- **Fails when:** it is materialized. Then use the rows of the last refresh.
- **Example:** `SELECT count(*) FROM v` with `v` = “rows above 5” is `SELECT count(*) FROM t WHERE a > 5`.
:::

::::example{#ex-v-star view="row" level="easy" title="A star in a view" adds="the columns are fixed when the view is made" depth="quick"}
`contact` was made with `SELECT * FROM passenger`. The table gets a new column. Does the view show it?

:::step{why="The star is written out as a list of names at once."}
The list says `pid, name`.
:::

:::answer
**No.** New rows appear by themselves, new columns do not. Name the columns in a view.
:::

:::machine{#fig-v-ex-star spec="sql-09-v-ex-star" depth="quick"}
:::
::::

::::example{#ex-v-order view="row" level="medium" title="ORDER BY inside a view" adds="an order inside does not promise an order outside" depth="quick"}
`v` is `SELECT name, city FROM passenger ORDER BY name`. Is `SELECT * FROM v WHERE city = 'Delhi'` sorted by name?

:::step{why="Open the view: the order now stands in the brackets."}
Only the outermost `ORDER BY` promises an order.
:::

:::answer
**Often yes, but nobody promises it.** Write `ORDER BY` in the query that prints.
:::
::::

::::example{#ex-v-depends view="row" level="gate" title="The table under the view changes" adds="what a view allows to happen to its table" depth="quick"}
`contact` shows `pid, name, phone` of `passenger`. What happens to it with: a renamed column `name`, a dropped column `phone`, a dropped column `city`?

:::step{why="PostgreSQL remembers the column itself, not its letters."}
After the renaming the view still works, and still says `name`.
:::

:::step{why="The view needs phone. Nobody in the view needs city."}
Dropping `phone` is refused, dropping `city` goes through.
:::

:::answer
**Works, refused, goes through.** `DROP COLUMN phone CASCADE` would remove the whole view.
:::

:::machine{#fig-v-ex-depends spec="sql-09-v-ex-depends" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-05-q01" view="row" title="Two views and three changes" depth="quick"}
:::
:::practice{id="nx-sql-09-05-q05" view="row" title="The star and a new column" depth="quick"}
:::
:::solve{id="nx-sql-09-05-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-05-s04" view="row" depth="quick"}
:::

## Which views can be written to?

**Picture it:** a window in a wall. You reach through it and move a cup on the table behind. That works if you can see **which** cup. A photo of all cups does not help.

Choose a change and watch both sides:

:::machine{#fig-v-write spec="sql-09-v-write"}
:::

Now a view in which no row stands for a single row:

:::machine{#fig-v-groups spec="sql-09-v-groups" depth="quick"}
:::

**Rule:** a view can be written to when each of its rows is **one row of one table**.

- In PostgreSQL: one table in `FROM`, and no `DISTINCT`, `GROUP BY`, `HAVING`, `LIMIT`, `WITH`, `UNION`, sums or windows.
- A row may leave the view when it is changed. `WITH CHECK OPTION` forbids that.

::::example{#ex-v-decide level="medium" title="Three views, three answers" depth="quick"}
Which can be updated: passengers from Delhi; the cities with `DISTINCT`; each booking with the name of its passenger?

:::step{why="Behind each row stands one passenger."}
The first can.
:::

:::step{why="Delhi stands for three passengers."}
The second cannot.
:::

:::step{why="Each row belongs to one booking, but there are two tables in FROM."}
PostgreSQL refuses the third. MySQL allows some changes through a join.
:::

:::answer
**Only the first.** For the others an `INSTEAD OF` trigger can say what a change means.
:::
::::

**Spot it:** `UPDATE`, `INSERT` or `DELETE` with the name of a view.

:::trick{#trick-one-behind title="Point at the row behind" depth="quick"}
Take one row of the view and point at the row of the table it comes from. One row: it can be written. Several, or rows of two tables: it cannot.

- **Works when:** the question is about `UPDATE` or `DELETE`.
- **Fails when:** it is an `INSERT`, or a column is worked out. Then ask as well: where would the value be stored?
- **Example:** `SELECT city, count(*) … GROUP BY city`: many rows behind each, so no.
:::

::::example{#ex-v-computed view="row" level="easy" title="A column that is worked out" adds="a view can be writable in some columns only" depth="quick"}
`price` shows `amount` and `amount * 2 AS both_ways`. Which of the two can be changed?

:::step{why="The new value needs a place in the table."}
`amount` has one, `both_ways` has none.
:::

:::answer
**Only `amount`.** After that `both_ways` is right by itself.
:::

:::machine{#fig-v-ex-computed spec="sql-09-v-ex-computed" depth="quick"}
:::
::::

::::example{#ex-v-hidden view="row" level="medium" title="The column that is not shown" adds="INSERT needs every required column" depth="quick"}
`names` is `SELECT pid, name FROM passenger`. In `passenger` the column `city` is `NOT NULL` and has no default. Does `INSERT INTO names VALUES (9, 'Neha')` work? And an `UPDATE` of the name?

:::step{why="The view cannot say anything about city, so it would be NULL."}
`NOT NULL` refuses the row.
:::

:::step{why="The UPDATE leaves city as it is."}
It goes through.
:::

:::answer
**INSERT no, UPDATE yes.** The rules of the table hold for everybody who comes through the view.
:::
::::

::::example{#ex-v-cascade view="row" level="gate" title="A check option on a view on a view" adds="CASCADED looks at all conditions, LOCAL may not" depth="quick"}
`cheap` is “below 600”. `small` is “from `cheap`, above 200”, `WITH CHECK OPTION`. May an amount become 900 through `small`?

:::step{why="Without another word the option is CASCADED."}
The conditions of the views below are checked as well.
:::

:::answer
**No.** With `WITH LOCAL CHECK OPTION` it would go through here, because `cheap` has no check option of its own.
:::

:::machine{#fig-v-ex-cascade spec="sql-09-v-ex-cascade" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-05-q02" view="row" title="Which views take an UPDATE?" depth="quick"}
:::
:::practice{id="nx-sql-09-05-q03" view="row" title="Rows that leave the view" depth="quick"}
:::
:::practice{id="nx-sql-09-05-q06" view="row" title="Two conditions and one check" depth="quick"}
:::
:::solve{id="nx-sql-09-05-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-09-05-s03" view="row" depth="quick"}
:::

## Materialized views: the rows are stored

**Picture it:** a printed timetable on the wall. Reading it takes a second. When a train is changed, the paper is wrong until somebody hangs up a new one.

:::machine{#fig-v-stored spec="sql-09-v-stored" depth="quick"}
:::

**Rule:** `CREATE MATERIALIZED VIEW m AS query` stores the rows. They change only with `REFRESH MATERIALIZED VIEW m`.

- Good for a slow query that is read often and may be a little old.
- It can have indexes, like a table.
- While a plain `REFRESH` runs, readers wait. With `CONCURRENTLY` they do not, but the view needs a unique index.

::::example{#ex-v-when level="medium" title="Which of the two?" depth="quick"}
The sum of 5 crore payments takes 40 seconds. It is shown on a page that 1,000 people open each hour. The number of yesterday is good enough.

:::step{why="An ordinary view does the whole work each time."}
1,000 times 40 seconds in one hour.
:::

:::step{why="Stored once a night, it is read in a moment."}
One run of 40 seconds.
:::

:::answer
**A materialized view, refreshed at night.** For “may this person board now?” it would be wrong: that must be true at this moment.
:::
::::

**Spot it:** the word `MATERIALIZED`, or “the report is slow, and may be an hour old”.

:::trick{#trick-last-refresh title="Find the last REFRESH" depth="quick"}
Go through the statements from the end to the last `REFRESH`, or to the `CREATE`. Work the query out with the rows of **that** moment.

- **Works when:** the database is PostgreSQL.
- **Fails when:** in SQL Server an indexed view follows every change, and Oracle can refresh at each `COMMIT`.
- **Example:** create with 10, insert 5, refresh, insert 7: the sum is 15.
:::

::::example{#ex-v-nochange view="row" level="easy" title="Correct the stored number by hand" adds="its rows can only come from the query" depth="quick"}
A stored total is wrong because a fare was wrong. Can you run `UPDATE` on the materialized view?

:::step{why="Its rows are the answer of a query, nothing else."}
PostgreSQL refuses each change.
:::

:::answer
**No.** Correct the table, then refresh.
:::

:::machine{#fig-v-ex-nochange spec="sql-09-v-ex-nochange" depth="quick"}
:::
::::

::::example{#ex-v-table view="row" level="medium" title="View, stored view, or a new table?" adds="three ways to keep an answer" depth="quick"}
`CREATE VIEW`, `CREATE MATERIALIZED VIEW` and `CREATE TABLE … AS` are written with the same query. What does each of them remember?

:::step{why="Ask twice: does it keep the query? Does it keep rows?"}
View: only the query. Materialized: both. Table: only the rows.
:::

:::answer
**The table forgets where its rows came from**, so nobody can refresh it. It is right for a state that must stay: the prices of 1 January.
:::
::::

::::example{#ex-v-concurrently view="row" level="gate" title="Why a unique index?" adds="what CONCURRENTLY has to compare" depth="quick"}
`REFRESH … CONCURRENTLY` is refused on a new materialized view. Why does it ask for a unique index?

:::step{why="Readers keep the old rows while the new ones are worked out."}
At the end only the differences are written.
:::

:::step{why="To find them, each old row must be laid beside its new one."}
For that a row needs something that is there only once.
:::

:::answer
**The index tells the rows apart.** `CREATE UNIQUE INDEX ON m (train_no)`, without a `WHERE`, and it works.
:::

:::machine{#fig-v-ex-index spec="sql-09-v-ex-index" depth="quick"}
:::
::::

:::practice{id="nx-sql-09-05-q04" view="row" title="What does the stored sum say?" depth="quick"}
:::
:::solve{id="nx-sql-09-05-s05" view="row" depth="quick"}
:::

:::summary{#summary}
- A view is a stored query. `FROM v` means `FROM (query) v`, asked of the tables of now.
- It gives a word one meaning, and can hide columns and rows.
- It is not faster than its query.
- It can be written to when each of its rows is one row of one table.
- `WITH CHECK OPTION`: no row is written that the view would not show, and the views below count too.
- A materialized view stores its rows. They are as old as the last `REFRESH`.
:::
