---
id: duplicates-and-latest
subject: sql
chapter: interview-patterns
title: Duplicates and the latest row
order: 3
prerequisites: [nth-and-top-n]
pyq_topics: [db/sql]
est_minutes: 55
difficulty: core
status: published
needs_review: false
scope: beyond
sources:
  - "Nexora's own text, examples and figures. Every table and result is printed by PostgreSQL 19 when the page is built."
  - "Facts checked against the PostgreSQL 19 manual: DELETE, SELECT (DISTINCT ON), INSERT (ON CONFLICT) and section 5.6 (System Columns)."
updated: "2026-12-28"
---

A student presses “Register” and nothing happens. So they press again, and once more. The next morning the list for the exam hall holds the same person three times. Three chairs are kept free for one student. **Which two rows do you throw away?**

The same three rows raise another question: if the phone number was corrected the third time, which row is the true one?

:::why{#why}
- **The problem:** A table holds one thing several times. Counts are too high, letters go out twice, and a join multiplies rows.
- **The obvious way:** Look at the list, find equal lines, delete by hand.
- **Where it hurts:** With 200,000 rows nobody can look. And one careless `DELETE` takes **all** copies, so the student is not on the list at all.
- **The idea:** Say in words when two rows mean the same thing. Put these rows on one pile, number each pile, and keep number 1.
:::

:::terms{#terms}
- **Duplicate:** Two rows that stand for the same thing in the real world, also if some columns differ.
- **Business key:** The columns that say “it is the same thing”: the email address, or student and exam.
- **Pile:** All rows with the same business key. In SQL a group, or a partition of a window.
- **Upsert:** Insert the row, or change the old one if the key is there already.
- **Anti-join:** Keep the rows for which **no** partner exists.
:::

## What does “the same” mean?

Look at the list. The number `id` differs in every row, so for the database no two rows are equal.

:::machine{#fig-same spec="sql-13-dup-same" depth="quick"}
:::

- `SELECT DISTINCT *` finds nothing to remove, because `id` is different each time.
- You have to say it: here two rows are the same registration when `email` **and** `exam` are equal.
- Divya registered for two exams. That is no duplicate.

:::world{#world}
- **Payments:** A shop that gets the same message twice must not charge twice. It keeps the number of each message and refuses the second.
- **Address books:** Phones offer to merge contacts that have one number.
- **History tables:** Prices and addresses are stored with a date. “The present price” is the latest row of each product.
- **When not to delete:** Repeated rows are often true: two pens bought on one day are two sales. Ask before you remove anything.
:::

## Find the repeats

**Picture it:** the post office sorts letters into boxes, one box for each address. You do not compare letters with each other. You look for boxes with more than one letter.

:::machine{#fig-find spec="sql-13-dup-find" depth="quick"}
:::

**Rule:** `GROUP BY` the business key, `HAVING count(*) > 1`. The groups that remain are the piles.

- To see the whole rows, not only the keys, put `count(*) OVER (PARTITION BY key)` beside each row and keep those above 1.
- `count(*) - 1` for each pile, added up, is the number of rows that are too many.

::::example{#ex-find level="easy" title="How many rows are too many?" depth="quick"}
`reg` has 6 rows. How many must go, so that each person stands once for each exam?

:::step{why="Name the key first. It comes from the meaning, not from the table."}
Key: `(email, exam)`.
:::

:::step{why="Every pile may keep one row."}
Rows to remove = all rows − number of piles.
:::

:::step{why="count(DISTINCT …) takes a list of columns in brackets."}
`SELECT count(*) - count(DISTINCT (email, exam)) FROM reg`
:::

:::answer
$6 - 4 = 2$ rows too many. Check: Asha's pile has 3 rows, and 3 − 1 = 2.
:::
::::

**Spot it:** “appears more than once”, “registered twice”, “duplicate emails”, “same person, same day”.

:::trick{#trick-key title="Two rows are the same when …" depth="quick"}
Finish this sentence before you write. What you list after “when” goes into `GROUP BY`, and nothing else.

- **Works when:** you can name the columns.
- **Fails when:** you put the `id` or the time into `GROUP BY` as well. Then every pile has one row, and you find no duplicate.
- **Example:** “… when email and exam are equal” → `GROUP BY email, exam`.
:::

::::example{#ex-case view="row" level="easy" title="Asha@Mail and asha@mail" adds="values must be brought into one form before they are compared" depth="quick"}
The table has `asha@mail`, `Asha@Mail` and `asha@mail ` with a space at the end. How many piles does `GROUP BY email` make?

:::step{why="For the database these are three different texts."}
Three piles, each with one row.
:::

:::step{why="Group by the cleaned value. The stored one stays as it is."}
`GROUP BY lower(trim(email))`
:::

:::answer
**3 piles** at first, **1** after cleaning.
:::

:::machine{#fig-ex-case spec="sql-13-dup-case" depth="quick"}
:::
::::

::::example{#ex-rows view="row" level="medium" title="Show the whole rows" adds="the window keeps the rows that GROUP BY would melt" depth="quick"}
“Show all columns of the rows that have a duplicate.” `GROUP BY` can only show the key. What now?

:::step{why="The size of the pile is needed beside every row."}
`count(*) OVER (PARTITION BY email, exam) AS n`
:::

:::step{why="Filter outside, as always with a window."}
`WHERE n > 1`
:::

:::answer
**3 rows**, all three registrations of Asha for the DB exam.
:::

:::machine{#fig-ex-rows spec="sql-13-dup-rows" depth="quick"}
:::
::::

::::example{#ex-pairs view="row" level="gate" title="Pairs, each only once" adds="a self join finds pairs, and < removes the mirror images" depth="quick"}
A pile has 4 rows. How many rows does this give? `SELECT * FROM reg a JOIN reg b ON a.email = b.email AND a.exam = b.exam AND a.id < b.id`. And with `<>` in place of `<`?

:::step{why="Each row on the left meets the later ones only."}
$3 + 2 + 1 = 6$ pairs.
:::

:::step{why="With <> each pair comes in both directions."}
$4 \times 3 = 12$.
:::

:::answer
**6 and 12.** Pairs grow quickly: a pile of 100 rows makes 4950. To **find** piles, group.
:::
::::

:::practice{id="nx-sql-13-03-q01" view="row" title="Which GROUP BY finds them?" depth="quick"}
:::
:::practice{id="nx-sql-13-03-q02" view="row" title="How many rows are too many?" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s03" view="row" depth="quick"}
:::

## Delete all but one

**Picture it:** three equal letters lie on a pile. You do not say “throw away equal letters”, for then all three go. You say: “keep the first of each pile, throw away the rest”.

:::machine{#fig-delete spec="sql-13-dup-delete" depth="quick"}
:::

**Rule:** number each pile with `ROW_NUMBER() OVER (PARTITION BY key ORDER BY what is kept first)`. Delete the rows with a number above 1, named by their primary key.

Three habits that save your job:

1. Run it as a `SELECT` first. Look at the rows that would go.
2. Work inside `BEGIN … ROLLBACK`, until the number of deleted rows is the one you expected.
3. Then add `UNIQUE (email, exam)`. Otherwise the duplicates are back tomorrow.

::::example{#ex-delete level="medium" title="Keep the newest registration" depth="quick"}
Asha corrected the phone number in the last registration. Keep the **newest** row of each pile.

:::step{why="The row that is kept must get number 1, so the newest comes first."}
`ORDER BY at DESC`
:::

:::step{why="Two rows at the same moment would be numbered by chance. A second key decides."}
`ORDER BY at DESC, id DESC`
:::

:::step{why="Delete by the primary key: it names exactly one row."}
`DELETE FROM reg WHERE id IN (SELECT id FROM (…) t WHERE n > 1)`
:::

:::answer
The rows 1 and 2 go, and row 5 with the right phone number stays.
:::
::::

**Spot it:** “remove duplicates but keep one”, “keep the first”, “clean the table”.

:::trick{#trick-exists title="Delete who has an older twin" depth="quick"}
Without a window: delete a row `r` when `EXISTS` a row `o` with the same key and `o.id < r.id`.

- **Works when:** the smallest `id` is to be kept, and no part of the key is `NULL`.
- **Fails when:** `exam` is `NULL` in both rows. `NULL = NULL` is not true, so both stay.
- **Example:** ids 1, 2, 5: 2 and 5 have an older twin, 1 has none.
:::

::::example{#ex-all view="row" level="easy" title="The DELETE that takes everything" adds="a condition on the pile is true for every row in it" depth="quick"}
Somebody writes `DELETE FROM reg WHERE (email, exam) IN (SELECT email, exam FROM reg GROUP BY email, exam HAVING count(*) > 1)`. What is left of Asha?

:::step{why="The condition speaks about the key. All three rows have this key."}
All three rows go.
:::

:::answer
**Nothing.** Asha is not registered any more. A condition that is to spare one row must tell the rows apart.
:::

:::machine{#fig-ex-all spec="sql-13-dup-all" depth="quick"}
:::
::::

::::example{#ex-ctid view="row" level="medium" title="Rows that are equal in every column" adds="without a key, the place of the row names it" depth="quick"}
A log has no key, and two rows are equal in all columns. `DELETE … WHERE` cannot tell them apart. What names one of them?

:::step{why="PostgreSQL has a hidden column with the place where the row lies."}
`ctid`, for example `(0,2)`: block 0, second row.
:::

:::answer
Use `ctid` like a key, inside this one statement only: the place changes when a row is updated. The other way: copy `SELECT DISTINCT *` into a new table.
:::

:::machine{#fig-ex-ctid spec="sql-13-dup-ctid" depth="quick"}
:::
::::

::::example{#ex-conflict view="row" level="gate" title="Never let them in" adds="ON CONFLICT decides at the moment of inserting" depth="quick"}
With `UNIQUE (email, exam)`, what happens at `INSERT … ON CONFLICT (email, exam) DO UPDATE SET phone = EXCLUDED.phone`, if Asha is there already?

:::step{why="The unique rule finds the old row. The new one stands ready under the name EXCLUDED."}
No second row is made. The old row gets the new phone number.
:::

:::answer
**One row, with the new phone.** With `DO NOTHING` the old number would stay. Without `ON CONFLICT` it is an error.
:::

:::machine{#fig-ex-conflict spec="sql-13-dup-conflict" depth="quick"}
:::
::::

:::practice{id="nx-sql-13-03-q03" view="row" title="Which row remains?" depth="quick"}
:::
:::practice{id="nx-sql-13-03-q04" view="row" title="What does this DELETE leave?" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s04" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s05" view="row" depth="quick"}
:::

## The latest row of each

**Picture it:** a notice board. New notices are pinned over old ones about the same subject. You want to read only what lies **on top**, for each subject.

- `max(day)` gives the newest day, but not the other columns of that row.
- The whole row on top is asked. Three ways lead there, and they give one answer.

:::machine{#fig-latest spec="sql-13-dup-latest" depth="quick"}
:::

**Rule:** the latest row of each = the row for which **no later one** with the same key exists.

| Way | In words | Good when |
|---|---|---|
| `DISTINCT ON (key) … ORDER BY key, day DESC` | first row of each pile | PostgreSQL only, shortest |
| `row_number() … = 1` | number 1 of each pile | every database, and any N |
| `NOT EXISTS` a later one | nothing lies on top of it | no window allowed; keeps ties |

::::example{#ex-latest level="easy" title="The present price of each product" depth="quick"}
`price(product, day, amount)` keeps every change. Print the price that holds today.

:::step{why="One row of the answer is one product, with its newest line."}
Pile: `product`. On top: the largest `day`.
:::

:::step{why="DISTINCT ON needs its columns first in ORDER BY. The next key decides who is on top."}
`SELECT DISTINCT ON (product) product, day, amount FROM price ORDER BY product, day DESC`
:::

:::answer
**Lamp 700, Mug 250, Pen 25.** The lamp became cheaper, so `max(amount)` would be wrong.
:::
::::

**Spot it:** “latest”, “current”, “most recent order of each customer”, “last login”. A pile, and an order by time.

:::trick{#trick-tie-latest title="Ask for a second key" depth="quick"}
After `ORDER BY day DESC` always ask: “Can two rows have the same day?” If yes, add the key: `ORDER BY day DESC, id DESC`.

- **Works when:** the later `id` was really written later.
- **Fails when:** the question wants **both** rows of a tie. Then use `rank` or `NOT EXISTS`.
- **Example:** two orders on one day: `row_number` gives one of them, `rank` gives both.
:::

::::example{#ex-mixed view="row" level="easy" title="A row that never existed" adds="two maxima in one group may come from two different rows" depth="quick"}
`SELECT product, max(day), max(amount) FROM price GROUP BY product`. What is wrong with the lamp?

:::step{why="Each max looks for itself."}
The newest day belongs to 700. The highest amount, 750, is older.
:::

:::answer
It prints the newest day **with the old price**. No row of the table looks like this.
:::

:::machine{#fig-ex-mixed spec="sql-13-dup-mixed" depth="quick"}
:::
::::

::::example{#ex-asof view="row" level="medium" title="The price on a certain day" adds="first cut off the future, then take the latest" depth="quick"}
What did each product cost on 6 March?

:::step{why="Later changes did not exist on that day."}
`WHERE day <= '2026-03-06'` comes first.
:::

:::step{why="Of what remains, the top of each pile."}
`DISTINCT ON (product) … ORDER BY product, day DESC`
:::

:::answer
**Lamp 700, Mug 250, Pen 20.** The pen costs 25 only from 10 March on.
:::

:::machine{#fig-ex-asof spec="sql-13-dup-asof" depth="quick"}
:::
::::

::::example{#ex-anti view="row" level="gate" title="LEFT JOIN … IS NULL, read aloud" adds="an anti-join on a later row is the same as “latest”" depth="quick"}
What does this give? `SELECT a.* FROM price a LEFT JOIN price b ON b.product = a.product AND b.day > a.day WHERE b.product IS NULL`

:::step{why="b is a later price of the same product."}
A row of `a` with a later one finds partners.
:::

:::step{why="WHERE keeps only the rows whose partner side is empty."}
Those are the rows without any later one.
:::

:::answer
**The latest row of each product.** If two rows share the last day, both come. With `b.day < a.day` it gives the **first** row of each.
:::
::::

:::practice{id="nx-sql-13-03-q05" view="row" title="Which query gives the latest order?" depth="quick"}
:::
:::practice{id="nx-sql-13-03-q06" view="row" title="Two orders on the last day" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s06" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s07" view="row" depth="quick"}
:::
:::solve{id="nx-sql-13-03-s08" view="row" depth="quick"}
:::

:::summary{#summary title="On one screen"}
- “Two rows are the same when …”: finish the sentence, then you have the key.
- Find: `GROUP BY` key, `HAVING count(*) > 1`. Whole rows: `count(*) OVER (PARTITION BY key)`.
- Clean values first: `lower(trim(email))`.
- Delete: `ROW_NUMBER` in each pile, remove the numbers above 1, by primary key. Look with `SELECT` first.
- Then `UNIQUE`, and `ON CONFLICT` for what comes later.
- Latest row: `DISTINCT ON`, or `ROW_NUMBER = 1`, or “no later one exists”. Never `max` of each column.
- Same day twice? Add a second key, or keep both on purpose.
:::
