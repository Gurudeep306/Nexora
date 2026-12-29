---
id: sql-tricks
subject: sql
chapter: mastery
title: "Every trick on one page"
order: 2
prerequisites: [gate-sql]
pyq_topics: []
est_minutes: 45
difficulty: core
status: published
needs_review: false
sources:
  - "The tricks are collected from the lessons when the notes are built. The figures and results are printed by PostgreSQL 19."
updated: "2026-12-29"
---

Ravi has solved this one ten times: the best student, `ORDER BY … LIMIT 1`. In the interview two students have the same marks. Ravi's query shows one of them, and the interviewer waits.

A trick is a short cut through a field: quick, as long as no fence stands there. So learn each one with its fence:

- Read a title and say the **move** aloud.
- Then say **when it fails**. If you cannot, open it.

Mark each one as known or to repeat. This device remembers it, and the next round holds only the ones to repeat.

## All tricks

:::tricks{#all}
:::

## When a trick fails

**Picture it:** you go home the usual way without thinking. Today one road is closed, and only a small sign says so.

:::machine{#fig-fails spec="sql-15-t-fails" depth="quick"}
:::

**Rule:** say the condition of the trick before you use it. In SQL the fence is nearly always one of three: a tie, a `NULL`, or nothing at all.

::::example{#ex-condition level="medium" title="The best student" depth="quick"}
“Show the best student.” The marks are 91, 91, 84. The habit says `ORDER BY marks DESC LIMIT 1`. What is wrong?

:::step{why="LIMIT 1 is right if there is one best row."}
Here two share the first place, and one is cut off.
:::

:::step{why="And if somebody has no mark?"}
In PostgreSQL `DESC` puts `NULL` first. The best student is then somebody without a mark.
:::

:::answer
**`WHERE marks = (SELECT max(marks) …)`**: ties stay, and `NULL` is passed over.
:::
::::

**Spot it:** a question you know, with one more row, one missing value or one other word.

:::trick{#trick-condition title="Name the fence first" depth="quick"}
Ask three things: could two rows be equal, could a value be missing, could there be no row at all?

- **Works when:** the schema or the printed rows give you the answer.
- **Fails when:** the question rules it out. A key forbids the tie, `NOT NULL` forbids the gap. Then the short cut is right.
- **Example:** `count(*) = 3` for “all three courses” is right if (roll, course) is a key.
:::

::::example{#ex-zero view="row" level="easy" title="A department with nobody in it" adds="count of a row full of NULLs" depth="quick"}
“`count(*)` counts the people.” After a `LEFT JOIN` too?

:::step{why="LEFT JOIN writes one row of NULLs for the empty department."}
`count(*)` counts this row: 1.
:::

:::answer
**No. `count(e.name)` gives the 0.**
:::

:::machine{#fig-ex-zero spec="sql-15-t-ex-zero" depth="quick"}
:::
::::

::::example{#ex-week view="row" level="medium" title="The last day of the month" adds="a date is a moment" depth="quick"}
“`BETWEEN` holds both ends.” Is an order from 31 January, 18:30, inside `BETWEEN '2026-01-01' AND '2026-01-31'`, if the column is a `timestamp`?

:::step{why="Without a time, the date means midnight, the first moment of the day."}
18:30 comes after it.
:::

:::answer
**No.** Write `>= '2026-01-01' AND < '2026-02-01'`. For a column of type `date` the trick is right.
:::
::::

::::example{#ex-outer view="row" level="gate" title="NOT NULL inside, and still wrong" adds="the NULL of the outer row" depth="quick"}
“`NOT IN` is safe if the inner column is `NOT NULL`.” Then it equals `NOT EXISTS`. Always?

:::step{why="Look at the outer side: one r.a is NULL."}
`NULL NOT IN (2)` is unknown: the row goes. `NOT EXISTS` finds no equal row: it stays.
:::

:::answer
**Only if both columns are `NOT NULL`**, or the inner list is empty.
:::

:::machine{#fig-ex-outer spec="sql-15-t-ex-outer" depth="quick"}
:::
::::

:::practice{id="nx-sql-15-02-q01" view="row" title="Counting for “every”" depth="quick"}
:::
:::practice{id="nx-sql-15-02-q02" view="row" title="The three highest" depth="quick"}
:::
:::practice{id="nx-sql-15-02-q03" view="row" title="Always true?" depth="quick"}
:::
:::practice{id="nx-sql-15-02-q04" view="row" title="Half a key" depth="quick"}
:::
:::practice{id="nx-sql-15-02-q05" view="row" title="Orders of January" depth="quick"}
:::
:::solve{id="nx-sql-15-02-s01" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-02-s02" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-02-s03" view="row" depth="quick"}
:::
:::solve{id="nx-sql-15-02-s04" view="row" depth="quick"}
:::

:::summary{#summary}
- A trick has two halves: the move, and when it fails.
- Three fences come again and again: a tie, a `NULL`, no row at all.
- “The best” can be more than one row.
- After a `LEFT JOIN`, count a column of the right table.
- Counting for “every” needs a key, or `DISTINCT`.
- A key or `NOT NULL` in the schema makes the short cut safe again.
:::
